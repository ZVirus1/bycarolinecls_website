/**
 * What the TimeTree sync writes for one entry, kept apart from
 * sync-timetree.mjs so it can be tested without Firebase or TimeTree.
 *
 * Pure functions only: no network, no credentials, no logging.
 */
import { DAY_MS, localDate, localTime, seriesMayReach } from '../apps/admin/src/lib/ics.js'

/**
 * Output of scripts/timetree-fetch.mjs -> the shape the sync works with.
 *
 * `end` becomes exclusive for every entry. TimeTree gives an all-day entry's
 * end as midnight of its LAST day (a one-day entry has end == start), while
 * iCalendar and timed entries end at the instant after. One meaning for
 * `endAt` saves every reader from knowing which source a booking came from.
 */
export function fromTimetreeJson(data) {
  if (!Array.isArray(data?.events)) throw new Error('JSON has no events array')
  return data.events.map((e) => {
    const start = new Date(e.start)
    let end = new Date(e.end ?? e.start)
    if (isNaN(end.getTime()) || end < start) end = start
    if (e.allDay) end = new Date(end.getTime() + DAY_MS)
    return {
      uid: e.uid,
      summary: e.title,
      note: e.note,
      location: e.location,
      allDay: !!e.allDay,
      messages: Array.isArray(e.messages) ? e.messages : [],
      start,
      end,
      timezone: e.startTimezone ?? null,
      recurrence: Array.isArray(e.recurrence) && e.recurrence.length ? e.recurrence : null,
    }
  })
}

/** True when the entry repeats (has a rule or extra dates). */
export function repeats(e) {
  return Array.isArray(e.recurrence) && e.recurrence.some((l) => /^(RRULE|RDATE)[:;]/i.test(l))
}

/**
 * Inside the sync window [from, to). A repeating entry that began earlier is
 * kept while its rule may still reach the window, so a weekly entry set up
 * months ago is not dropped just because its first date has passed.
 */
export function inWindow(e, from, to) {
  if (e.end > from && e.start < to) return true
  return e.start < to && seriesMayReach(e.recurrence, from)
}

function validZone(tz) {
  if (!tz) return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz })
    return true
  } catch {
    return false
  }
}

/**
 * The start/end fields added for readers that need the whole span (the
 * WhatsApp assistant's availability check).
 *
 * Days are counted in the business timezone, except for all-day entries,
 * which are dates rather than instants: those are counted in their own
 * timezone (TimeTree often keeps them at UTC midnight).
 */
export function scheduleFields(e, tz) {
  const dayZone = e.allDay && validZone(e.timezone) ? e.timezone : tz
  const lastInstant = new Date(Math.max(e.start.getTime(), e.end.getTime() - 1))
  const firstDay = localDate(e.start, dayZone)
  const lastDay = localDate(lastInstant, dayZone)
  return {
    startAt: e.start.toISOString(),
    endAt: e.end.toISOString(),
    allDay: !!e.allDay,
    timezone: e.timezone ?? null,
    recurrence: e.recurrence?.length ? e.recurrence.map(String) : null,
    multiDay: lastDay !== firstDay,
    appointmentEndDate: e.allDay ? lastDay : localDate(lastInstant, tz),
  }
}

/** Fields compared to decide whether an existing doc needs rewriting. */
const SCHEDULE_KEYS = ['startAt', 'endAt', 'allDay', 'timezone', 'multiDay', 'appointmentEndDate']

/** Cheap deep-equal: threads are short, and only text and author can change. */
export function sameMessages(a, b) {
  const left = a ?? []
  const right = b ?? []
  if (left.length !== right.length) return false
  return left.every((m, i) => m.id === right[i].id && m.text === right[i].text)
}

/**
 * The doc body for one entry, minus the server timestamps the caller adds.
 *
 * hasInvoice is deliberately NOT in here: it belongs to us, not TimeTree.
 * Including it would wipe the invoice flag off a booking whose title or time
 * later changed in TimeTree, orphaning the invoice.
 */
export function buildPayload(e, { tz, uid, messagesFetched }) {
  const messages = (e.messages ?? []).map((m) => ({
    id: String(m.id ?? ''),
    author: m.author ?? '',
    text: String(m.text ?? ''),
    at: m.at ?? null,
  }))

  const payload = {
    clientName: e.summary || 'TimeTree event',
    appointmentDate: localDate(e.start, tz),
    appointmentTime: e.allDay ? '' : localTime(e.start, tz),
    // TimeTree shows a start and an end; the admin now shows the same range.
    appointmentEndTime: e.allDay ? '' : localTime(e.end, tz),
    address: e.location || '',
    note: e.note || '',
    ...scheduleFields(e, tz),
    source: 'timetree',
    timetreeUid: uid,
  }

  // Only claim a thread is empty when we actually managed to read threads.
  if (messagesFetched || messages.length) payload.messages = messages

  return { payload, messages }
}

/** True when an existing doc differs from the new payload in anything we own. */
export function needsUpdate(prior, payload) {
  return (
    prior.appointmentDate !== payload.appointmentDate ||
    prior.appointmentTime !== payload.appointmentTime ||
    prior.appointmentEndTime !== payload.appointmentEndTime ||
    prior.clientName !== payload.clientName ||
    (prior.note || '') !== payload.note ||
    (prior.address || '') !== payload.address ||
    SCHEDULE_KEYS.some((k) => prior[k] !== payload[k]) ||
    JSON.stringify(prior.recurrence ?? null) !== JSON.stringify(payload.recurrence) ||
    ('messages' in payload && !sameMessages(prior.messages, payload.messages))
  )
}
