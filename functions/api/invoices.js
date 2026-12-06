/**
 * POST /api/invoices - the WhatsApp assistant makes or settles an invoice.
 *
 * When Caroline sends the assistant's invoice draft (after she tapped Received
 * on a DP or the full payment), the assistant calls this endpoint. It does what
 * the admin's Generate Invoice does, in one Firestore transaction:
 *   create: takes the next INV-YYYY-NNNN from settings/counters and writes the
 *           invoice fields onto the booking (hasInvoice: true, Paid 50%);
 *   settle: marks the booking's invoice paid in full, or makes one already
 *           settled when the client paid everything in one go.
 *
 * Safe by construction:
 * - Only the assistant can call it: every request is signed (HMAC-SHA256 over
 *   timestamp + body) with INVOICE_HMAC_SECRET and must be under 5 minutes old.
 * - It signs in to Firestore as its own service account (INVOICE_SA_JSON), not
 *   as a person, and writes only invoice fields - never the booking's name,
 *   date, time or title, which TimeTree owns.
 * - The same request twice makes one invoice (requestId is stored and
 *   checked), and a booking that already has an invoice is never given a
 *   second one.
 * - The booking's date must match the date the assistant expects, so a wrong
 *   link can't put an invoice on someone else's appointment.
 */
import { firestore } from '../_lib/firestore.js'
import {
  fromFields,
  invoiceNumber,
  parseRequest,
  plan,
  toFields,
  verifySignature,
} from '../_lib/invoice.js'

const MAX_BODY = 32 * 1024
const RETRIES = 3

export async function onRequestPost(context) {
  return handle(context.request, context.env)
}

export async function handle(request, env, fetchImpl = fetch) {
  const secret = env.INVOICE_HMAC_SECRET
  if (!secret || !env.INVOICE_SA_JSON || !env.FIREBASE_PROJECT_ID) {
    return json({ error: 'not_configured' }, 503)
  }

  const body = await request.text()
  if (body.length > MAX_BODY) return json({ error: 'too_large' }, 413)
  const ok = await verifySignature(
    secret,
    request.headers.get('X-WA-Timestamp'),
    request.headers.get('X-WA-Signature'),
    body,
    Math.floor(Date.now() / 1000),
  )
  if (!ok) return json({ error: 'Unauthorized' }, 401)

  let parsed
  try {
    parsed = parseRequest(JSON.parse(body))
  } catch {
    return json({ error: 'invalid json' }, 400)
  }
  if (!parsed.ok) return json({ error: parsed.error }, 400)
  const req = parsed.value

  const db = firestore(env.INVOICE_SA_JSON, env.FIREBASE_PROJECT_ID, fetchImpl)
  const apptPath = `appointments/${req.appointmentId}`
  const counterPath = 'settings/counters'
  const year = req.invoice.invoiceDate.slice(0, 4)
  const counterKey = `invoice_${year}`

  for (let attempt = 1; ; attempt++) {
    const tx = await db.begin()
    try {
      const raw = await db.get(apptPath, tx)
      const appt = raw ? fromFields(raw) : null
      const step = plan(req, appt)

      if (step.kind === 'done' || step.kind === 'refuse') {
        await db.rollback(tx)
        if (step.kind === 'done')
          return json({ ok: true, invoiceNumber: step.invoiceNumber, already: true })
        return json({ error: step.error, invoiceNumber: step.invoiceNumber ?? null }, step.status)
      }

      const now = new Date()
      const writes = []
      let number = step.invoiceNumber ?? null
      if (step.kind === 'create') {
        const counter = fromFields((await db.get(counterPath, tx)) || {})
        const seq = (Number(counter[counterKey]) || 0) + 1
        number = invoiceNumber(year, seq)
        writes.push({
          update: { name: db.name(counterPath), fields: toFields({ [counterKey]: seq }) },
          updateMask: { fieldPaths: [counterKey] },
        })
        step.fields.invoiceNumber = number
      }
      const fields = { ...step.fields, updatedAt: now }
      writes.push({
        update: { name: db.name(apptPath), fields: toFields(fields) },
        updateMask: { fieldPaths: Object.keys(fields) },
        currentDocument: { exists: true },
      })
      await db.commit(tx, writes)
      console.log(`invoice ${step.kind} ${number} for ${req.appointmentId}`)
      return json({ ok: true, invoiceNumber: number, action: step.kind })
    } catch (err) {
      await db.rollback(tx)
      // A transaction that lost a race comes back 409 (ABORTED): read again.
      if (err.status === 409 && attempt < RETRIES) continue
      console.error('invoice write failed:', err.message)
      return json({ error: 'write_failed' }, 502)
    }
  }
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}
