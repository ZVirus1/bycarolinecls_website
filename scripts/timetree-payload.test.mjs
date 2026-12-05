/**
 * Run with `npm test`. Made-up entries only: no TimeTree, no Firestore.
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseEvents } from '../apps/admin/src/lib/ics.js'
import {
  fromTimetreeJson,
  inWindow,
  repeats,
  buildPayload,
  needsUpdate,
} from './timetree-payload.mjs'

const TZ = 'Asia/Jakarta'
const ms = (iso) => Date.parse(iso)

/** The shape scripts/timetree-fetch.mjs writes, built from made-up events. */
const fetched = {
  calendarId: 'demo',
  fetchedAt: '2027-03-01T00:00:00.000Z',
  messagesFetched: false,
  events: [
    {
      uid: 'normal-1',
      title: 'Sample A',
      note: '',
      location: '',
      allDay: false,
      start: new Date(ms('2027-03-10T02:00:00Z')).toISOString(), // 09:00 WIB
      end: new Date(ms('2027-03-10T04:00:00Z')).toISOString(), // 11:00 WIB
      startTimezone: 'Asia/Jakarta',
      endTimezone: 'Asia/Jakarta',
      recurring: false,
      recurrence: null,
      messages: [],
    },
    {
      uid: 'twoday-1',
      title: 'Sample B',
      note: '',
      location: '',
      allDay: false,
      start: '2027-03-12T01:00:00.000Z', // 12 Mar 08:00 WIB
      end: '2027-03-13T10:00:00.000Z', // 13 Mar 17:00 WIB
      startTimezone: 'Asia/Jakarta',
      endTimezone: 'Asia/Jakarta',
      recurring: false,
      recurrence: null,
      messages: [],
    },
    {
      // TimeTree all-day: end is midnight of the LAST day, so a one-day entry
      // has end == start. Kept at UTC midnight, as TimeTree often does.
      uid: 'allday-1',
      title: 'Sample C',
      note: '',
      location: '',
      allDay: true,
      start: '2027-03-20T00:00:00.000Z',
      end: '2027-03-20T00:00:00.000Z',
      startTimezone: 'UTC',
      endTimezone: 'UTC',
      recurring: false,
      recurrence: null,
      messages: [],
    },
    {
      // Two-day all-day entry in Jakarta time: 24 and 25 March.
      uid: 'allday-2',
      title: 'Sample D',
      note: '',
      location: '',
      allDay: true,
      start: '2027-03-23T17:00:00.000Z',
      end: '2027-03-24T17:00:00.000Z',
      startTimezone: 'Asia/Jakarta',
      endTimezone: 'Asia/Jakarta',
      recurring: false,
      recurrence: null,
      messages: [],
    },
    {
      // Weekly, first occurrence long before the sync window.
      uid: 'weekly-1',
      title: 'Sample E',
      note: '',
      location: '',
      allDay: false,
      start: '2026-01-03T03:00:00.000Z',
      end: '2026-01-03T05:00:00.000Z',
      startTimezone: 'Asia/Jakarta',
      endTimezone: 'Asia/Jakarta',
      recurring: true,
      recurrence: ['RRULE:FREQ=WEEKLY;BYDAY=SA', 'EXDATE:20260110T030000Z'],
      messages: [],
    },
  ],
}

const from = new Date('2027-01-01T00:00:00Z')
const to = new Date('2028-01-01T00:00:00Z')

function payloadsByUid(events) {
  const out = {}
  for (const e of events) out[e.uid] = buildPayload(e, { tz: TZ, uid: e.uid }).payload
  return out
}

test('TimeTree JSON: every entry, including the repeating one, is kept in the window', () => {
  const events = fromTimetreeJson(fetched).filter((e) => inWindow(e, from, to))
  assert.deepEqual(
    events.map((e) => e.uid),
    ['normal-1', 'twoday-1', 'allday-1', 'allday-2', 'weekly-1'],
  )
  assert.deepEqual(
    events.filter(repeats).map((e) => e.uid),
    ['weekly-1'],
  )
})

test('TimeTree JSON: stored payload per entry', () => {
  const p = payloadsByUid(fromTimetreeJson(fetched))

  assert.deepEqual(p['normal-1'], {
    clientName: 'Sample A',
    appointmentDate: '2027-03-10',
    appointmentTime: '09:00',
    appointmentEndTime: '11:00',
    address: '',
    note: '',
    startAt: '2027-03-10T02:00:00.000Z',
    endAt: '2027-03-10T04:00:00.000Z',
    allDay: false,
    timezone: 'Asia/Jakarta',
    recurrence: null,
    multiDay: false,
    appointmentEndDate: '2027-03-10',
    source: 'timetree',
    timetreeUid: 'normal-1',
  })

  assert.equal(p['twoday-1'].appointmentDate, '2027-03-12')
  assert.equal(p['twoday-1'].appointmentTime, '08:00')
  assert.equal(p['twoday-1'].appointmentEndTime, '17:00')
  assert.equal(p['twoday-1'].startAt, '2027-03-12T01:00:00.000Z')
  assert.equal(p['twoday-1'].endAt, '2027-03-13T10:00:00.000Z')
  assert.equal(p['twoday-1'].multiDay, true)
  assert.equal(p['twoday-1'].appointmentEndDate, '2027-03-13')

  // All-day: end becomes exclusive (start of the day after the last day).
  assert.equal(p['allday-1'].appointmentDate, '2027-03-20')
  assert.equal(p['allday-1'].appointmentTime, '')
  assert.equal(p['allday-1'].appointmentEndTime, '')
  assert.equal(p['allday-1'].allDay, true)
  assert.equal(p['allday-1'].timezone, 'UTC')
  assert.equal(p['allday-1'].startAt, '2027-03-20T00:00:00.000Z')
  assert.equal(p['allday-1'].endAt, '2027-03-21T00:00:00.000Z')
  assert.equal(p['allday-1'].multiDay, false)
  assert.equal(p['allday-1'].appointmentEndDate, '2027-03-20')

  assert.equal(p['allday-2'].appointmentDate, '2027-03-24')
  assert.equal(p['allday-2'].endAt, '2027-03-25T17:00:00.000Z')
  assert.equal(p['allday-2'].multiDay, true)
  assert.equal(p['allday-2'].appointmentEndDate, '2027-03-25')

  assert.deepEqual(p['weekly-1'].recurrence, [
    'RRULE:FREQ=WEEKLY;BYDAY=SA',
    'EXDATE:20260110T030000Z',
  ])
  assert.equal(p['weekly-1'].appointmentDate, '2026-01-03')
  assert.equal(p['weekly-1'].multiDay, false)
})

test('a repeating entry that ended before the window is still dropped', () => {
  const [e] = fromTimetreeJson({
    events: [{ ...fetched.events[4], recurrence: ['RRULE:FREQ=WEEKLY;UNTIL=20260301T000000Z'] }],
  })
  assert.equal(inWindow(e, from, to), false)
  const [counted] = fromTimetreeJson({
    events: [{ ...fetched.events[4], recurrence: ['RRULE:FREQ=WEEKLY;COUNT=500'] }],
  })
  assert.equal(inWindow(counted, from, to), true) // COUNT is not expanded: assume it reaches
})

test('an old non-repeating entry stays outside the window, as before', () => {
  const [e] = fromTimetreeJson({ events: [{ ...fetched.events[4], recurrence: null }] })
  assert.equal(inWindow(e, from, to), false)
})

test('messages: left out unless threads were read, as before', () => {
  const [e] = fromTimetreeJson(fetched)
  assert.equal('messages' in buildPayload(e, { tz: TZ, uid: 'x' }).payload, false)
  assert.deepEqual(
    buildPayload(e, { tz: TZ, uid: 'x', messagesFetched: true }).payload.messages,
    [],
  )
})

test('existing docs without the new fields are updated once, then left alone', () => {
  const [e] = fromTimetreeJson(fetched)
  const { payload } = buildPayload(e, { tz: TZ, uid: e.uid })
  const legacy = {
    clientName: payload.clientName,
    appointmentDate: payload.appointmentDate,
    appointmentTime: payload.appointmentTime,
    appointmentEndTime: payload.appointmentEndTime,
    address: '',
    note: '',
  }
  assert.equal(needsUpdate(legacy, payload), true)
  const stored = { ...payload, hasInvoice: true }
  assert.equal(needsUpdate(stored, payload), false)
  assert.equal(needsUpdate({ ...stored, recurrence: ['RRULE:FREQ=DAILY'] }, payload), true)
  assert.equal(needsUpdate({ ...stored, endAt: '2027-03-10T05:00:00.000Z' }, payload), true)
})

const ICS = [
  'BEGIN:VCALENDAR',
  'BEGIN:VEVENT',
  'UID:ics-normal',
  'DTSTART:20270310T020000Z',
  'DTEND:20270310T040000Z',
  'SUMMARY:Sample A',
  'END:VEVENT',
  'BEGIN:VEVENT',
  'UID:ics-twoday',
  'DTSTART;TZID=Asia/Jakarta:20270312T080000',
  'DTEND;TZID=Asia/Jakarta:20270313T170000',
  'SUMMARY:Sample B',
  'END:VEVENT',
  'BEGIN:VEVENT',
  'UID:ics-allday',
  'DTSTART;VALUE=DATE:20270320',
  'DTEND;VALUE=DATE:20270321',
  'SUMMARY:Sample C',
  'END:VEVENT',
  'BEGIN:VEVENT',
  'UID:ics-weekly',
  'DTSTART:20260103T030000Z',
  'DTEND:20260103T050000Z',
  'RRULE:FREQ=WEEKLY;BYDAY=SA',
  'EXDATE:20260110T030000Z',
  'SUMMARY:Sample E',
  'END:VEVENT',
  'END:VCALENDAR',
].join('\r\n')

test('ICS: DTEND, TZID and RRULE lines reach the stored payload', () => {
  const events = parseEvents(ICS, { from, to, tz: TZ, includeDetails: true, keepSeries: true })
  const p = payloadsByUid(events)
  assert.deepEqual(Object.keys(p).sort(), ['ics-allday', 'ics-normal', 'ics-twoday', 'ics-weekly'])

  assert.equal(p['ics-normal'].timezone, 'UTC')
  assert.equal(p['ics-normal'].multiDay, false)
  assert.equal(p['ics-normal'].appointmentTime, '09:00')

  assert.equal(p['ics-twoday'].timezone, 'Asia/Jakarta')
  assert.equal(p['ics-twoday'].startAt, '2027-03-12T01:00:00.000Z')
  assert.equal(p['ics-twoday'].endAt, '2027-03-13T10:00:00.000Z')
  assert.equal(p['ics-twoday'].multiDay, true)
  assert.equal(p['ics-twoday'].appointmentEndDate, '2027-03-13')

  // ICS all-day DTEND is already exclusive; stored as midnight WIB.
  assert.equal(p['ics-allday'].allDay, true)
  assert.equal(p['ics-allday'].endAt, '2027-03-20T17:00:00.000Z')
  assert.equal(p['ics-allday'].multiDay, false)
  assert.equal(p['ics-allday'].appointmentEndDate, '2027-03-20')

  assert.deepEqual(p['ics-weekly'].recurrence, [
    'RRULE:FREQ=WEEKLY;BYDAY=SA',
    'EXDATE:20260110T030000Z',
  ])
})

test('ICS: default callers see the same events and fields as before', () => {
  const events = parseEvents(ICS, { from, to, tz: TZ })
  assert.equal(events.length, 3) // the old weekly entry is not kept without keepSeries
  for (const e of events) assert.deepEqual(Object.keys(e).sort(), ['allDay', 'end', 'start'])
})
