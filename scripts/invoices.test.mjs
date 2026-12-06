/**
 * Run with `npm test`. A fake Firestore and a made-up service account key:
 * nothing here reaches Google.
 */
import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import { handle } from '../functions/api/invoices.js'
import { _resetToken } from '../functions/_lib/firestore.js'
import { fromFields, parseRequest, plan, sign, toFields } from '../functions/_lib/invoice.js'
import {
  invoiceRecord,
  servicesData,
  subtotalOf,
  settledPatch,
} from '../apps/admin/src/lib/invoiceRecord.js'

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
        if (w.currentDocument?.exists === true && !store.has(path))
          return new Response('{}', { status: 404 })
        if (w.currentDocument?.exists === false && store.has(path))
          return new Response('{}', { status: 400 })
        if (!w.updateMask) {
          store.set(path, { ...w.update.fields }) // no mask: the whole document
          continue
        }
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
    formData: {
      name: 'Sample Client',
      phone: '0812000000',
      address: 'Jl. Contoh 1, Medan',
      invoiceDate: '2026-12-06',
      appointmentTime: '07:00',
      bank: 'BCA',
      accountName: 'Demo',
      accountNo: '0000000000',
    },
    items: [{ description: 'Makeup Party / Graduation', quantity: 1, total: '1.000.000' }],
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

// ---- the shared record: the portal's Generate Invoice saves exactly as before ----

/** InvoiceView.vue's inline code before it moved to lib/invoiceRecord.js, frozen. */
function legacyRecord(formData, items, settled, settledDate, invoiceNumber) {
  const getServicesData = () => {
    const services = []
    items.forEach((item) => {
      if (item.description) {
        services.push({
          description: item.description,
          quantity: item.quantity,
          total: item.total,
          numericTotal: Number(String(item.total).replace(/[^\d]/g, '')) || 0,
        })
      }
    })
    return services
  }
  const calculateSubtotal = () => {
    let subtotal = 0
    items.forEach((item) => {
      if (item.description) {
        const unit = Number(String(item.total).replace(/[^\d]/g, '')) || 0
        subtotal += unit * item.quantity
      }
    })
    return subtotal
  }
  return {
    invoiceNumber,
    clientName: formData.name.trim(),
    phone: formData.phone.trim(),
    address: formData.address.trim(),
    appointmentDate: formData.appointmentDate,
    appointmentTime: formData.appointmentTime,
    invoiceDate: formData.invoiceDate,
    services: getServicesData(),
    subtotal: calculateSubtotal(),
    paid: settled ? calculateSubtotal() : calculateSubtotal() / 2,
    balance: settled ? 0 : calculateSubtotal() / 2,
    settled,
    settledDate,
    bank: formData.bank,
    accountName: formData.accountName,
    accountNo: formData.accountNo,
    hasInvoice: true,
  }
}

const FORMS = [
  [{ name: ' Ana ', phone: ' 0812 ', address: ' Jl. A, Medan ', invoiceDate: '2026-12-06', appointmentDate: '2026-12-07', appointmentTime: '02:00', bank: 'BCA', accountName: 'X', accountNo: '1' },
    [{ description: 'Makeup Party / Graduation', quantity: 1, total: '1.000.000' }]],
  [{ name: 'B', phone: '', address: '', invoiceDate: '2026-12-06', appointmentDate: '2027-01-01', appointmentTime: '07:30', bank: '', accountName: '', accountNo: '' },
    [{ description: 'Makeup Mom / Mature', quantity: 3, total: '1.333.333' }, { description: '', quantity: 1, total: '500.000' }, { description: 'Trial', quantity: 1, total: '' }]],
  [{ name: 'C', phone: '1', address: 'x', invoiceDate: '2026-01-31', appointmentDate: '2026-02-01', appointmentTime: '', bank: 'BCA', accountName: 'Y', accountNo: '2' },
    [{ description: 'Rp style', quantity: '2', total: 'Rp 1.500.000,-' }, { description: 'Free', quantity: 1, total: 0 }]],
] // prettier-ignore

test("shared record = the generator's old inline code, for every case", () => {
  for (const [form, items] of FORMS)
    for (const settled of [false, true]) {
      const got = invoiceRecord({
        formData: form,
        items,
        settled,
        settledDate: '2026-12-06',
        invoiceNumber: 'INV-2026-0001',
      })
      const want = legacyRecord(form, items, settled, '2026-12-06', 'INV-2026-0001')
      assert.deepEqual(got, want)
      assert.deepEqual(Object.keys(got), Object.keys(want)) // same order on the record
      assert.deepEqual(servicesData(items), want.services)
      assert.equal(subtotalOf(items), want.subtotal)
    }
  assert.deepEqual(settledPatch(true, '2026-12-06'), { settled: true, settledDate: '2026-12-06' })
})

// ---- the endpoint ------------------------------------------------------------

test("create: next number, the generator's record on the booking", async () => {
  const fs = fakeFirestore({
    'appointments/appt1': booking(),
    'settings/counters': { invoice_2026: 6 },
  })
  const r = await post(body(), fs)
  assert.equal(r.status, 200)
  assert.equal(r.json.invoiceNumber, 'INV-2026-0007')
  const d = fs.doc('appointments/appt1')
  const want = invoiceRecord({
    formData: { ...body().formData, appointmentDate: '2027-01-10' },
    items: body().items.map((i) => ({ ...i, isPredefined: false })),
    settled: false,
    settledDate: '2026-12-06',
    invoiceNumber: 'INV-2026-0007',
  })
  for (const [k, v] of Object.entries(want)) assert.deepEqual(d[k], v, k)
  assert.equal(d.waRequestId, 'draft-0001-abcd')
  assert.equal(d.title, 'Party - client') // fields outside the invoice untouched
  assert.equal(fs.doc('settings/counters').invoice_2026, 7)
  assert.equal(r.json.invoice.subtotal, 1_000_000)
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

test("settle: what the list's Lunas writes, nothing else", async () => {
  const before = booking({ hasInvoice: true, invoiceNumber: 'INV-2026-0003', subtotal: 1_000_000, paid: 500_000, balance: 500_000, settled: false }) // prettier-ignore
  const fs = fakeFirestore({
    'appointments/appt1': before,
    'settings/counters': { invoice_2026: 9 },
  })
  const r = await post(
    body({ action: 'settle', requestId: 'draft-0002-abcd', settledDate: '2027-01-09' }),
    fs,
  )
  assert.equal(r.status, 200)
  assert.equal(r.json.invoiceNumber, 'INV-2026-0003')
  const d = fs.doc('appointments/appt1')
  assert.equal(d.settled, true)
  assert.equal(d.settledDate, '2027-01-09')
  assert.equal(d.paid, 500_000) // as Lunas leaves it
  assert.equal(d.clientName, before.clientName)
  assert.equal(fs.doc('settings/counters').invoice_2026, 9)
  const again = await post(
    body({ action: 'settle', requestId: 'draft-0002-abcd', settledDate: '2027-01-09' }),
    fs,
  )
  assert.equal(again.json.already, true)
})

test('settle with no invoice yet: made already settled (paid in one go)', async () => {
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

test('peek: the saved invoice, nothing written', async () => {
  const fs = fakeFirestore({
    'appointments/appt1': booking({
      hasInvoice: true,
      invoiceNumber: 'INV-2026-0003',
      subtotal: 5,
    }),
    'appointments/appt2': booking(),
  })
  const r = await post({ action: 'peek', requestId: 'draft-0003-abcd', appointmentId: 'appt1', appointmentDate: '2027-01-10' }, fs) // prettier-ignore
  assert.equal(r.json.invoice.invoiceNumber, 'INV-2026-0003')
  assert.equal(r.json.invoice.title, undefined)
  const none = await post({ action: 'peek', requestId: 'draft-0003-abcd', appointmentId: 'appt2', appointmentDate: '2027-01-10' }, fs) // prettier-ignore
  assert.equal(none.json.invoice, null)
  assert.ok(!fs.calls.some((c) => c.url.endsWith(':commit')))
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
  assert.equal((await post(body({ items: [] }), fs)).status, 400)
  assert.equal(
    (await post(body({ items: [{ description: 'x', quantity: 1, total: '0' }] }), fs)).status,
    400,
  )
  assert.equal(fs.doc('appointments/appt1').hasInvoice, undefined)
})

test('no booking yet: a stand-alone invoice, as Generate Invoice makes with no event chosen', async () => {
  const fs = fakeFirestore({
    'appointments/appt1': booking(),
    'settings/counters': { invoice_2026: 2 },
  })
  const r = await post(body({ appointmentId: undefined }), fs)
  assert.equal(r.status, 200)
  assert.equal(r.json.invoiceNumber, 'INV-2026-0003')
  assert.equal(r.json.appointmentId, 'wa-draft-0001-abcd')
  assert.equal(r.json.standalone, true)
  const d = fs.doc('appointments/wa-draft-0001-abcd')
  const want = invoiceRecord({
    formData: { ...body().formData, appointmentDate: '2027-01-10' },
    items: body().items.map((i) => ({ ...i, isPredefined: false })),
    settled: false,
    settledDate: '2026-12-06',
    invoiceNumber: 'INV-2026-0003',
  })
  for (const [k, v] of Object.entries(want)) assert.deepEqual(d[k], v, k)
  assert.equal(d.waRequestId, 'draft-0001-abcd')
  assert.ok(d.createdAt && d.updatedAt)
  assert.equal(d.source, undefined) // never looks like a TimeTree entry, so the sync leaves it
  assert.equal(fs.doc('appointments/appt1').hasInvoice, undefined) // no booking touched
  // The same request again finds it: one invoice, one number.
  const again = await post(body({ appointmentId: undefined }), fs)
  assert.equal(again.json.invoiceNumber, 'INV-2026-0003')
  assert.equal(again.json.already, true)
  assert.equal(fs.doc('settings/counters').invoice_2026, 3)
})

test('stand-alone: paid in one go is made settled; settling it later works on its id', async () => {
  const fs = fakeFirestore({ 'settings/counters': {} })
  const full = await post(
    body({ action: 'settle', requestId: 'draft-0009-full', appointmentId: '' }),
    fs,
  )
  assert.equal(fs.doc(`appointments/${full.json.appointmentId}`).settled, true)

  const dp = await post(body({ appointmentId: undefined }), fs)
  const id = dp.json.appointmentId
  const settle = await post(
    body({ action: 'settle', requestId: 'draft-0002-full', appointmentId: id }),
    fs,
  )
  assert.equal(settle.json.action, 'settle')
  assert.equal(settle.json.invoiceNumber, dp.json.invoiceNumber)
  assert.equal(fs.doc(`appointments/${id}`).settled, true)
  // Peek still needs an id.
  assert.equal((await post({ action: 'peek', requestId: 'draft-0003-abcd', appointmentDate: '2027-01-10' }, fs)).status, 400) // prettier-ignore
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

test("parseRequest: the generator's inputs, the subtotal by the shared code", () => {
  const p = parseRequest(
    body({ items: [{ description: 'Makeup Mom / Mature', quantity: 2, total: '1.300.000' }] }),
  )
  assert.equal(p.ok, true)
  assert.equal(plan(p.value, booking()).fields.paid, 1_300_000)
})
