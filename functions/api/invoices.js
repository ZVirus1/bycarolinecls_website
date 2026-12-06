/**
 * POST /api/invoices - the WhatsApp assistant makes, settles or looks up a
 * booking's invoice, exactly as the admin's Generate Invoice / Lunas would.
 *
 *   create: next INV-YYYY-NNNN from settings/counters (the year is the invoice
 *           date's, as the generator's is today's) and the record from
 *           lib/invoiceRecord.js - the one copy the generator also uses -
 *           written onto the chosen calendar booking, in one transaction;
 *   settle: the booking's invoice marked settled (what the invoice list's Lunas
 *           writes), or one made already settled when paid in one go;
 *   peek:   the booking's invoice as saved (nothing written).
 *
 * With no appointmentId (the booking isn't in the calendar yet), create and
 * settle make a stand-alone invoice, as Generate Invoice does with no calendar
 * event chosen, at appointments/wa-<requestId>; Caroline links it to the
 * booking later from Invoices > Link to calendar event.
 *
 * The PDF is not made here: it is the generator's own InvoicePreview, which the
 * assistant's server prints from /admin/print.
 *
 * Safe by construction:
 * - Only the assistant can call it: every request is signed (HMAC-SHA256 over
 *   timestamp + body) with INVOICE_HMAC_SECRET and must be under 5 minutes old.
 * - It signs in to Firestore as its own service account (INVOICE_SA_JSON).
 * - The same request twice makes one invoice (requestId is stored and
 *   checked); a booking that already has an invoice never gets a second one.
 * - The booking's date must match the date the assistant expects, so a wrong
 *   link can't put an invoice on someone else's appointment.
 */
import { firestore } from '../_lib/firestore.js'
import {
  fromFields,
  invoiceNumber,
  parseRequest,
  plan,
  shownInvoice,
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
  // A stand-alone invoice gets an id made from the request, so a retry finds
  // the one it already made instead of making a second.
  const appointmentId = req.appointmentId ?? `wa-${req.requestId}`
  const apptPath = `appointments/${appointmentId}`
  const counterPath = 'settings/counters'
  const year = (req.formData?.invoiceDate || '').slice(0, 4)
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
          return json({
            ok: true,
            invoice: step.invoice,
            invoiceNumber: step.invoice?.invoiceNumber ?? null,
            appointmentId,
            already: req.action !== 'peek',
          })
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
      if (step.standalone) {
        // As Generate Invoice's addDoc with no calendar event chosen.
        fields.createdAt = now
        writes.push({
          update: { name: db.name(apptPath), fields: toFields(fields) },
          currentDocument: { exists: false },
        })
      } else {
        writes.push({
          update: { name: db.name(apptPath), fields: toFields(fields) },
          updateMask: { fieldPaths: Object.keys(fields) },
          currentDocument: { exists: true },
        })
      }
      await db.commit(tx, writes)
      console.log(`invoice ${step.kind} ${number} for ${appointmentId}`)
      const invoice = shownInvoice({ ...appt, ...step.fields })
      return json({
        ok: true,
        invoiceNumber: number,
        action: step.kind,
        invoice,
        appointmentId,
        standalone: !!step.standalone,
      })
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
