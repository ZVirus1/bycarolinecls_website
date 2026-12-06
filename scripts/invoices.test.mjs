/**
 * Run with `npm test`. A fake Firestore and a made-up service account key:
 * nothing here reaches Google.
 */
import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { handle } from '../functions/api/invoices.js'
import { _resetToken } from '../functions/_lib/firestore.js'
import { fromFields, parseRequest, plan, sign, toFields } from '../functions/_lib/invoice.js'

const SECRET = 'x'.repeat(40)
const PROJECT = 'demo-project'

async function makeKey() {
  const pair = await crypto.subtle.generateKey(
    {
      name: 'RSASSA-PKCS1-v1_5',
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: 'SHA-256',
    },
    true,
    ['sign', 'verify'],
  )
  const der = await crypto.subtle.exportKey('pkcs8', pair.privateKey)
  const b64 = Buffer.from(der).toString('base64')
  return `-----BEGIN PRIVATE KEY-----\n${b64}\n-----END PRIVATE KEY-----\n`
}
const SA = JSON.stringify({
  client_email: 'invoices@demo.iam.gserviceaccount.com',
  private_key: await makeKey(),
})
const ENV = { INVOICE_HMAC_SECRET: SECRET, INVOICE_SA_JSON: SA, FIREBASE_PROJECT_ID: PROJECT }

/** An in-memory Firestore that speaks just enough REST. */
function fakeFirestore(docs) {
  const calls = []
  const store = new Map(Object.entries(docs).map(([k, v]) => [k, toFields(v)]))
  const prefix = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`
  let abortNext = 0
  const fetchImpl = async (url, init = {}) => {
    calls.push({ url, method: init.method })
    if (url.startsWith('https://oauth2.googleapis.com/token'))
      return Response.json({ access_token: 'tok', expires_in: 3600 })
    assert.equal(init.headers.Authorization, 'Bearer tok')
    if (url === `${prefix}:beginTransaction`) return Response.json({ transaction: 'tx1' })
    if (url === `${prefix}:rollback`) return Response.json({})
    if (url === `${prefix}:commit`) {
      if (abortNext > 0) {
        abortNext--
        return new Response('{}', { status: 409 })
      }
      const { writes } = JSON.parse(init.body)
      for (const w of writes) {
        const path = w.update.name.split('/documents/')[1]
        if (w.currentDocument?.exists && !store.has(path))
          return new Response('{}', { status: 404 })
        const cur = store.get(path) || {}
        for (const f of w.updateMask.fieldPaths) cur[f] = w.update.fields[f]
        store.set(path, cur)
      }
      return Response.json({})
    }
    const path = decodeURIComponent(url.slice(prefix.length + 1).split('?')[0])
    return store.has(path)
      ? Response.json({ fields: store.get(path) })
      : new Response('{}', { status: 404 })
  }
  return {
    fetchImpl,
    calls,
    doc: (p) => (store.has(p) ? fromFields(store.get(p)) : null),
    abort: (n) => (abortNext = n),
  }
}

const booking = (extra = {}) => ({
  title: 'Party - client',
  clientName: 'From TimeTree',
  appointmentDate: '2027-01-10',
  appointmentTime: '07:00',
  ...extra,
})

function body(extra = {}) {
  return {
    action: 'create',
    requestId: 'draft-0001-abcd',
    appointmentId: 'appt1',
    appointmentDate: '2027-01-10',
    invoice: {
      invoiceDate: '2026-12-06',
      services: [{ description: 'Makeup Party / Graduation', quantity: 1, unitPrice: 1_000_000 }],
      phone: '0812000000',
      address: 'Jl. Contoh 1, Medan',
      bank: 'BCA',
      accountName: 'Demo',
      accountNo: '0000000000',
    },
    ...extra,
  }
}

async function post(payload, fs, { secret = SECRET, ts = Math.floor(Date.now() / 1000) } = {}) {
  const raw = JSON.stringify(payload)
  const req = new Request('https://site/api/invoices', {
    method: 'POST',
    body: raw,
    headers: {
      'X-WA-Timestamp': String(ts),
      'X-WA-Signature': await sign(secret, String(ts), raw),
    },
  })
  const res = await handle(req, ENV, fs.fetchImpl)
  return { status: res.status, json: await res.json() }
}

beforeEach(() => _resetToken())

test('create: next number from the yearly counter, invoice fields only', async () => {
  const fs = fakeFirestore({
    'appointments/appt1': booking(),
    'settings/counters': { invoice_2026: 6 },
  })
  const r = await post(body(), fs)
  assert.equal(r.status, 200)
  assert.equal(r.json.invoiceNumber, 'INV-2026-0007')
  const d = fs.doc('appointments/appt1')
  assert.equal(d.hasInvoice, true)
  assert.equal(d.subtotal, 1_000_000)
  assert.equal(d.paid, 500_000)
  assert.equal(d.balance, 500_000)
  assert.equal(d.settled, false)
  assert.deepEqual(d.services, [
    {
      description: 'Makeup Party / Graduation',
      quantity: 1,
      total: '1.000.000',
      numericTotal: 1_000_000,
    },
  ])
  // TimeTree's fields untouched
  assert.equal(d.clientName, 'From TimeTree')
  assert.equal(d.appointmentTime, '07:00')
  assert.equal(d.title, 'Party - client')
  assert.equal(fs.doc('settings/counters').invoice_2026, 7)
})

test('the same request twice makes one invoice', async () => {
  const fs = fakeFirestore({ 'appointments/appt1': booking(), 'settings/counters': {} })
  const a = await post(body(), fs)
  const b = await post(body(), fs)
  assert.equal(a.json.invoiceNumber, 'INV-2026-0001')
  assert.equal(b.json.invoiceNumber, 'INV-2026-0001')
  assert.equal(b.json.already, true)
  assert.equal(fs.doc('settings/counters').invoice_2026, 1)
})

test('a booking that already has an invoice never gets a second one', async () => {
  const fs = fakeFirestore({
    'appointments/appt1': booking({ hasInvoice: true, invoiceNumber: 'INV-2026-0003' }),
    'settings/counters': { invoice_2026: 9 },
  })
  const r = await post(body(), fs)
  assert.equal(r.status, 409)
  assert.equal(r.json.error, 'has_invoice')
  assert.equal(r.json.invoiceNumber, 'INV-2026-0003')
  assert.equal(fs.doc('settings/counters').invoice_2026, 9)
})

test('settle: existing invoice paid in full, number and subtotal kept', async () => {
  const fs = fakeFirestore({
    'appointments/appt1': booking({
      hasInvoice: true,
      invoiceNumber: 'INV-2026-0003',
      subtotal: 1_000_000,
      paid: 500_000,
      balance: 500_000,
      settled: false,
    }),
    'settings/counters': { invoice_2026: 9 },
  })
  const r = await post(
    body({
      action: 'settle',
      requestId: 'draft-0002-abcd',
      invoice: { ...body().invoice, settledDate: '2027-01-09' },
    }),
    fs,
  )
  assert.equal(r.status, 200)
  assert.equal(r.json.invoiceNumber, 'INV-2026-0003')
  const d = fs.doc('appointments/appt1')
  assert.equal(d.settled, true)
  assert.equal(d.settledDate, '2027-01-09')
  assert.equal(d.paid, 1_000_000)
  assert.equal(d.balance, 0)
  assert.equal(fs.doc('settings/counters').invoice_2026, 9)
})

test('settle with no invoice yet: one made already settled (paid in one go)', async () => {
  const fs = fakeFirestore({
    'appointments/appt1': booking(),
    'settings/counters': { invoice_2026: 1 },
  })
  const r = await post(body({ action: 'settle' }), fs)
  assert.equal(r.json.invoiceNumber, 'INV-2026-0002')
  const d = fs.doc('appointments/appt1')
  assert.equal(d.settled, true)
  assert.equal(d.paid, 1_000_000)
  assert.equal(d.balance, 0)
})

test('refused: wrong date, missing booking, bad or old signature, bad body', async () => {
  const fs = fakeFirestore({ 'appointments/appt1': booking(), 'settings/counters': {} })
  assert.equal(
    (await post(body({ appointmentDate: '2027-01-11' }), fs)).json.error,
    'date_mismatch',
  )
  assert.equal((await post(body({ appointmentId: 'nope' }), fs)).status, 404)
  assert.equal((await post(body(), fs, { secret: 'y'.repeat(40) })).status, 401)
  assert.equal((await post(body(), fs, { ts: Math.floor(Date.now() / 1000) - 600 })).status, 401)
  const noLines = body()
  noLines.invoice.services = []
  assert.equal((await post(noLines, fs)).status, 400)
  assert.equal(fs.doc('appointments/appt1').hasInvoice, undefined)
})

test('not configured: 503, nothing read', async () => {
  const fs = fakeFirestore({})
  const req = new Request('https://site/api/invoices', { method: 'POST', body: '{}' })
  const res = await handle(req, { ...ENV, INVOICE_HMAC_SECRET: '' }, fs.fetchImpl)
  assert.equal(res.status, 503)
  assert.equal(fs.calls.length, 0)
})

test('a transaction that loses a race is read again', async () => {
  const fs = fakeFirestore({
    'appointments/appt1': booking(),
    'settings/counters': { invoice_2026: 2 },
  })
  fs.abort(1)
  const r = await post(body(), fs)
  assert.equal(r.json.invoiceNumber, 'INV-2026-0003')
})

test('parseRequest works the subtotal out itself', () => {
  const p = parseRequest({
    ...body(),
    invoice: {
      ...body().invoice,
      services: [{ description: 'Makeup Mom / Mature', quantity: 2, unitPrice: 1_300_000 }],
    },
  })
  assert.equal(p.ok, true)
  assert.equal(p.value.invoice.subtotal, 2_600_000)
  assert.equal(plan(p.value, booking()).fields.paid, 1_300_000)
})
