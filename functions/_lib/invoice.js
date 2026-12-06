/**
 * Invoices made from the WhatsApp assistant, as the admin's own Generate
 * Invoice makes them (apps/admin/src/views/InvoiceView.vue): the same fields,
 * written onto the booking's `appointments` record with hasInvoice: true, and
 * the number taken from the same yearly counter (settings/counters).
 *
 * Pure functions here; functions/api/invoices.js does the I/O. Nothing in this
 * file knows a secret.
 *
 * What it never touches: clientName, appointmentDate, appointmentTime, title,
 * or anything else TimeTree owns. The booking stays as the sync wrote it.
 */

export const MAX_SERVICES = 12
export const MAX_TEXT = 200

/** "1.000.000" - how the admin form stores a line's `total`. */
export const idr = (n) => Math.round(n).toLocaleString('id-ID')

const DATE = /^\d{4}-\d{2}-\d{2}$/

function text(v, max = MAX_TEXT) {
  return String(v ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, max)
}

/**
 * Checks the request body. Returns { ok: true, value } or { ok: false, error }.
 * Amounts come in as whole rupiah per unit; the subtotal is worked out here,
 * the same way the admin form works it out.
 */
export function parseRequest(body) {
  if (!body || typeof body !== 'object') return bad('body')
  const action = body.action
  if (action !== 'create' && action !== 'settle') return bad('action')
  const requestId = text(body.requestId, 80)
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(requestId)) return bad('requestId')
  const appointmentId = text(body.appointmentId, 200)
  if (!/^[A-Za-z0-9_-]{1,200}$/.test(appointmentId)) return bad('appointmentId')
  const appointmentDate = text(body.appointmentDate, 10)
  if (!DATE.test(appointmentDate)) return bad('appointmentDate')

  const inv = body.invoice
  if (!inv || typeof inv !== 'object') return bad('invoice')
  if (!DATE.test(String(inv.invoiceDate || ''))) return bad('invoiceDate')
  const settledDate = inv.settledDate ? String(inv.settledDate) : String(inv.invoiceDate)
  if (!DATE.test(settledDate)) return bad('settledDate')
  if (!Array.isArray(inv.services) || !inv.services.length || inv.services.length > MAX_SERVICES)
    return bad('services')
  const services = []
  for (const s of inv.services) {
    const description = text(s?.description)
    const quantity = Number(s?.quantity)
    const unit = Number(s?.unitPrice)
    if (!description) return bad('services.description')
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50)
      return bad('services.quantity')
    if (!Number.isInteger(unit) || unit < 0 || unit > 1_000_000_000)
      return bad('services.unitPrice')
    services.push({ description, quantity, total: idr(unit), numericTotal: unit })
  }
  const subtotal = services.reduce((sum, s) => sum + s.numericTotal * s.quantity, 0)
  if (subtotal <= 0) return bad('subtotal')

  return {
    ok: true,
    value: {
      action,
      requestId,
      appointmentId,
      appointmentDate,
      invoice: {
        invoiceDate: String(inv.invoiceDate),
        settledDate,
        services,
        subtotal,
        phone: text(inv.phone, 40),
        address: text(inv.address, 300),
        bank: text(inv.bank, 40),
        accountName: text(inv.accountName, 80),
        accountNo: text(inv.accountNo, 40).replace(/[^\d -]/g, ''),
      },
    },
  }
}

function bad(field) {
  return { ok: false, error: `invalid ${field}` }
}

export const invoiceNumber = (year, seq) => `INV-${year}-${String(seq).padStart(4, '0')}`

/**
 * What to do with this booking, given what it holds now.
 *   { kind: 'create', fields }       - new invoice; the caller adds invoiceNumber
 *   { kind: 'settle', fields }       - existing invoice marked paid in full
 *   { kind: 'done', invoiceNumber }  - this same request already went through
 *   { kind: 'refuse', status, error, invoiceNumber? }
 */
export function plan(req, appt) {
  if (!appt) return { kind: 'refuse', status: 404, error: 'no_appointment' }
  if (appt.appointmentDate !== req.appointmentDate)
    return { kind: 'refuse', status: 409, error: 'date_mismatch' }

  const settle = req.action === 'settle'
  if (appt.hasInvoice) {
    const mine = appt.waRequestId === req.requestId || appt.waSettleRequestId === req.requestId
    if (mine && (!settle || appt.settled === true))
      return { kind: 'done', invoiceNumber: appt.invoiceNumber || null }
    if (!settle)
      return {
        kind: 'refuse',
        status: 409,
        error: 'has_invoice',
        invoiceNumber: appt.invoiceNumber || null,
      }
    // Paid in full: the invoice it already has, moved on. The subtotal is the
    // one on the record, so a settled invoice never disagrees with its deposit.
    const subtotal = Number(appt.subtotal) || req.invoice.subtotal
    return {
      kind: 'settle',
      invoiceNumber: appt.invoiceNumber || null,
      fields: {
        settled: true,
        settledDate: req.invoice.settledDate,
        paid: subtotal,
        balance: 0,
        waSettleRequestId: req.requestId,
      },
    }
  }

  const inv = req.invoice
  const fields = {
    hasInvoice: true,
    invoiceDate: inv.invoiceDate,
    services: inv.services,
    subtotal: inv.subtotal,
    // `paid` is an AMOUNT (the deposit, or everything when settled), as in
    // the admin's own invoices; `settled` is the flag the invoice list reads.
    paid: settle ? inv.subtotal : inv.subtotal / 2,
    balance: settle ? 0 : inv.subtotal / 2,
    settled: settle,
    settledDate: inv.settledDate,
    bank: inv.bank,
    accountName: inv.accountName,
    accountNo: inv.accountNo,
    waRequestId: req.requestId,
    invoiceSource: 'wa-assistant',
  }
  if (inv.phone) fields.phone = inv.phone
  if (inv.address) fields.address = inv.address
  if (settle) fields.waSettleRequestId = req.requestId
  return { kind: 'create', fields }
}

// ---- Firestore REST values ---------------------------------------------------

/** A JS value as a Firestore REST value (integers as integerValue, like the SDK). */
export function toValue(v) {
  if (v === null || v === undefined) return { nullValue: null }
  if (v instanceof Date) return { timestampValue: v.toISOString() }
  if (typeof v === 'boolean') return { booleanValue: v }
  if (typeof v === 'number')
    return Number.isSafeInteger(v) ? { integerValue: String(v) } : { doubleValue: v }
  if (typeof v === 'string') return { stringValue: v }
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toValue) } }
  return { mapValue: { fields: toFields(v) } }
}

export const toFields = (obj) =>
  Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, toValue(v)]))

export function fromValue(v) {
  if (!v || typeof v !== 'object') return undefined
  if ('stringValue' in v) return v.stringValue
  if ('integerValue' in v) return Number(v.integerValue)
  if ('doubleValue' in v) return v.doubleValue
  if ('booleanValue' in v) return v.booleanValue
  if ('nullValue' in v) return null
  if ('timestampValue' in v) return v.timestampValue
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromValue)
  if ('mapValue' in v) return fromFields(v.mapValue.fields || {})
  return undefined
}

export const fromFields = (fields) =>
  Object.fromEntries(Object.entries(fields || {}).map(([k, v]) => [k, fromValue(v)]))

// ---- request signature -------------------------------------------------------

export const MAX_SKEW_S = 300

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')

export async function sign(secret, timestamp, body) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const mac = await crypto.subtle.sign(
    'HMAC',
    key,
    new TextEncoder().encode(`${timestamp}.${body}`),
  )
  return hex(mac)
}

/** Constant-time: the time taken never says how many characters matched. */
export function sameHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

/** True when the request was signed with the shared secret in the last 5 min. */
export async function verifySignature(secret, timestamp, signature, body, nowS) {
  if (!secret || secret.length < 32) return false
  const ts = Number(timestamp)
  if (!Number.isInteger(ts) || Math.abs(nowS - ts) > MAX_SKEW_S) return false
  return sameHex(await sign(secret, String(ts), body), String(signature || '').toLowerCase())
}
