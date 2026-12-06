/**
 * Invoices made from the WhatsApp assistant, exactly as the admin's own
 * Generate Invoice makes them: the record comes from lib/invoiceRecord.js (the
 * one copy both use), written onto the chosen calendar booking with the next
 * number from settings/counters; settling writes what the invoice list's Lunas
 * writes. The PDF is the generator's own InvoicePreview, printed from
 * /admin/print by the assistant's server.
 *
 * Pure functions here; functions/api/invoices.js does the I/O. Nothing in this
 * file knows a secret.
 */

import { invoiceRecord, settledPatch, subtotalOf } from '../../apps/admin/src/lib/invoiceRecord.js'

export const MAX_ITEMS = 12
const DATE = /^\d{4}-\d{2}-\d{2}$/
const TIME = /^\d{2}:\d{2}$/

function text(v, max = 200) {
  return String(v ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .trim()
    .slice(0, max)
}

/**
 * Checks the request. The assistant sends the generator's own inputs (formData,
 * items, settled, settledDate), so what is saved comes from lib/invoiceRecord.js
 * exactly as the admin's Generate Invoice saves it.
 * Returns { ok: true, value } or { ok: false, error }.
 */
export function parseRequest(body) {
  if (!body || typeof body !== 'object') return bad('body')
  const action = body.action
  if (!['create', 'settle', 'peek'].includes(action)) return bad('action')
  const requestId = text(body.requestId, 80)
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(requestId)) return bad('requestId')
  // No booking to put it on (the calendar entry isn't in yet): a stand-alone
  // invoice, as Generate Invoice makes with no calendar event chosen. It is
  // linked to the booking later from Invoices > Link to calendar event.
  const appointmentId = text(body.appointmentId, 200) || null
  if (appointmentId === null ? action === 'peek' : !/^[A-Za-z0-9_-]{1,200}$/.test(appointmentId))
    return bad('appointmentId')
  const appointmentDate = text(body.appointmentDate, 10)
  if (!DATE.test(appointmentDate)) return bad('appointmentDate')
  const value = { action, requestId, appointmentId, appointmentDate }
  if (action === 'peek') return { ok: true, value }

  const f = body.formData
  if (!f || typeof f !== 'object') return bad('formData')
  const formData = {
    name: text(f.name, 120),
    phone: text(f.phone, 40),
    address: text(f.address, 300),
    invoiceDate: text(f.invoiceDate, 10),
    appointmentDate,
    appointmentTime: text(f.appointmentTime, 5),
    bank: text(f.bank, 40),
    accountName: text(f.accountName, 80),
    accountNo: text(f.accountNo, 40),
  }
  if (!formData.name) return bad('name')
  if (!DATE.test(formData.invoiceDate)) return bad('invoiceDate')
  if (formData.appointmentTime && !TIME.test(formData.appointmentTime))
    return bad('appointmentTime')
  if (!Array.isArray(body.items) || !body.items.length || body.items.length > MAX_ITEMS)
    return bad('items')
  const items = []
  for (const it of body.items) {
    const description = text(it?.description)
    const quantity = Number(it?.quantity)
    const total = text(it?.total, 20)
    if (!description) return bad('items.description')
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) return bad('items.quantity')
    if (!/^[\d.]{1,15}$/.test(total)) return bad('items.total')
    items.push({ description, quantity, total, isPredefined: false })
  }
  if (subtotalOf(items) <= 0) return bad('subtotal')
  const settledDate = text(body.settledDate, 10) || formData.invoiceDate
  if (!DATE.test(settledDate)) return bad('settledDate')
  return {
    ok: true,
    value: { ...value, formData, items, settled: action === 'settle', settledDate },
  }
}

function bad(field) {
  return { ok: false, error: `invalid ${field}` }
}

export const invoiceNumber = (year, seq) => `INV-${year}-${String(seq).padStart(4, '0')}`

/** The invoice fields a record holds (for peek and the assistant's settled PDF). */
const SHOWN = [
  'invoiceNumber', 'clientName', 'phone', 'address', 'appointmentDate', 'appointmentTime',
  'invoiceDate', 'services', 'subtotal', 'paid', 'balance', 'settled', 'settledDate', 'bank',
  'accountName', 'accountNo',
] // prettier-ignore

export const shownInvoice = (appt) =>
  Object.fromEntries(SHOWN.filter((k) => appt[k] !== undefined).map((k) => [k, appt[k]]))

/**
 * What to do with this booking, given what it holds now.
 *   { kind: 'create', fields }  - new invoice (the caller adds invoiceNumber)
 *   { kind: 'settle', fields }  - its invoice marked settled, as the list's Lunas does
 *   { kind: 'done', invoice }   - nothing to write (peek, or this request already went through)
 *   { kind: 'refuse', status, error, invoiceNumber? }
 */
export function plan(req, appt) {
  if (!appt && req.appointmentId === null)
    return { kind: 'create', standalone: true, fields: createFields(req) }
  if (!appt) return { kind: 'refuse', status: 404, error: 'no_appointment' }
  if (appt.appointmentDate !== req.appointmentDate)
    return { kind: 'refuse', status: 409, error: 'date_mismatch' }
  if (req.action === 'peek')
    return { kind: 'done', invoice: appt.hasInvoice ? shownInvoice(appt) : null }

  const settle = req.action === 'settle'
  if (appt.hasInvoice) {
    const mine = appt.waRequestId === req.requestId || appt.waSettleRequestId === req.requestId
    if (mine && (!settle || appt.settled === true))
      return { kind: 'done', invoice: shownInvoice(appt) }
    if (!settle)
      return {
        kind: 'refuse',
        status: 409,
        error: 'has_invoice',
        invoiceNumber: appt.invoiceNumber || null,
      }
    return {
      kind: 'settle',
      invoiceNumber: appt.invoiceNumber || null,
      fields: { ...settledPatch(true, req.settledDate), waSettleRequestId: req.requestId },
    }
  }
  // As Generate Invoice does when a calendar booking is chosen: the whole record
  // onto that booking. Plus which request made it, so a retry makes no second one.
  return { kind: 'create', fields: createFields(req) }
}

/** The record Generate Invoice saves, plus which request made it. */
function createFields(req) {
  const settle = req.action === 'settle'
  const fields = {
    ...invoiceRecord({
      formData: req.formData,
      items: req.items,
      settled: settle,
      settledDate: req.settledDate,
      invoiceNumber: null,
    }),
    waRequestId: req.requestId,
  }
  if (settle) fields.waSettleRequestId = req.requestId
  return fields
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
