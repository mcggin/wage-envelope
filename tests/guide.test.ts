import test from 'node:test'
import assert from 'node:assert/strict'
import {
  jobs,
  periods,
  buildGuide,
  topicIds,
  initial,
  jobNote,
  pairedEvidence,
  type Job,
  type Period,
} from '../lib/guide'
import { type Snapshot, ids, allRows } from '../lib/model'
import { suggest, privateCalendar, holidays } from '../lib/calendar'
import saved from '../data/week.json'

const data = saved as Snapshot
test('All 192 choices and every selected answer generate a usable call sheet without changing the official routing', () => {
  const lines = new Set<string>()
  const contacts = {
    start: '1350',
    filed: '1350',
    paper: '1588-0075',
    legal: '132',
    youth: '1644-3119',
    closed: '1350',
  }
  let n = 0
  for (const topic of topicIds)
    for (const job of Object.keys(jobs) as Job[])
      for (const period of Object.keys(periods) as Period[])
        for (const id of ids) {
          const choice = { topic, job, period }
          const rows = data.questions[id].rows
          const g = buildGuide(choice, rows)
          n++
          lines.add(g.line)
          assert.equal(g.contact.phone, contacts[topic])
          assert.match(g.action[1], /^https:\/\//)
          assert.equal(g.material.length, 3)
          assert.equal(g.steps.length, 3)
          assert.ok(
            g.line.includes(g.hello) && g.line.includes(g.ask) && g.line.startsWith('안녕하세요.'),
          )
          assert.ok(g.count > 0 && g.hits <= g.count)
          if (period !== 'none') assert.ok(g.line.includes(periods[period]))
          if (job === 'unknown') {
            assert.match(g.extra, /근로자/)
            assert.match(jobNote(choice), /1350/)
          }
          for (const row of rows) {
            const selected = buildGuide(choice, rows, row.service)
            assert.equal(selected.contact.phone, g.contact.phone)
            assert.equal(selected.line, g.line)
            if (g.marks.some((m) => !row.found.includes(m)))
              assert.ok(!row.found.includes(selected.gap))
          }
        }
  assert.equal(n, 192)
  assert.equal(lines.size, 96)
})
test('The data drives an actual spoken question, while the official number is constant', () => {
  const sample = [
    { service: 'A', found: ['laborPhone', 'payment'] as const },
    { service: 'B', found: ['certificate', 'payment'] as const },
  ]
  const rows = sample.map((r) => ({ ...r, found: [...r.found] }))
  const a = buildGuide(initial, rows, 'A'),
    b = buildGuide(initial, rows, 'B')
  assert.equal(a.gap, 'certificate')
  assert.equal(b.gap, 'laborPhone')
  assert.notEqual(a.extra, b.extra)
  assert.equal(a.contact.phone, b.contact.phone)
  assert.ok(
    buildGuide(initial, [{ service: 'C', found: ['certificate', 'payment', 'laborPhone'] }], 'C')
      .full,
  )
})
test('Paired terms must occur in the same answer, even across different questions', () => {
  const e = pairedEvidence(
    [
      { service: 'A', found: ['payment'] },
      { service: 'B', found: ['agencyPhone'] },
    ],
    'paper',
    'agencyPhone',
  )
  assert.deepEqual(e, { base: 'payment', count: 1, together: 0 })
  const both = allRows(data)
  const p = pairedEvidence(both, 'paper', 'agencyPhone')
  assert.equal(
    p.together,
    both.filter((r) => r.found.includes('agencyPhone') && r.found.includes('payment')).length,
  )
})
const at = (local: string) => new Date('2027-' + local + ':00+09:00')
test('January 1, weekends and lunar holiday dates are skipped using KST', () => {
  assert.equal(suggest('1350', at('01-01T08:14'))?.label, '1월 4일(월) 09:00')
  assert.equal(suggest('132', at('02-05T17:40'))?.label, '2월 10일(수) 09:00')
  assert.equal(suggest('1350', at('09-13T17:59'))?.label, '9월 17일(금) 09:00')
  assert.equal(suggest('1350', at('12-31T18:00')), null)
  assert.equal(suggest('1350', new Date('2028-02-15T00:00:00Z')), null)
})
test('132 closes earlier, the 10-minute call never overlaps lunch or the closing time', () => {
  assert.equal(suggest('132', at('01-04T11:30'))?.label, '1월 4일(월) 11:40')
  assert.equal(suggest('132', at('01-04T11:31'))?.label, '1월 4일(월) 13:00')
  assert.equal(suggest('1350', at('01-04T11:31'))?.label, '1월 4일(월) 11:50')
  assert.equal(suggest('1350', at('01-04T08:01'), 'afternoon')?.label, '1월 4일(월) 13:00')
  assert.equal(suggest('132', at('01-04T12:30'), 'morning')?.label, '1월 5일(화) 09:00')
  assert.equal(suggest('1588-0075', at('01-04T16:41'))?.label, '1월 5일(화) 10:00')
})
test('All checked dates offer only future weekday slots or no slot', () => {
  for (let day = 0; day < 365; day++) {
    const current = new Date(at('01-01T09:47').getTime() + day * 86400000)
    const slot = suggest('1350', current)
    assert.ok(slot)
    const korea = new Date(slot.utc.getTime() + 9 * 3600_000)
    assert.ok(![0, 6].includes(korea.getUTCDay()))
    assert.ok(!holidays.has(korea.toISOString().slice(5, 10)))
    assert.ok(slot.utc.getTime() >= current.getTime() + 600_000)
  }
})
test('ICS explicitly omits the agency, number, case, notes, reminders, and any URL', () => {
  const current = at('01-01T11:21')
  const event = privateCalendar(suggest('1350', current)!.utc, current, 'test-123')
  assert.match(event, /DTSTART:20270104T000000Z\r\nDTEND:20270104T001000Z/)
  assert.match(event, /SUMMARY:전화할 일\r\nCLASS:PRIVATE/)
  assert.ok(event.endsWith('END:VCALENDAR\r\n'))
  assert.doesNotMatch(
    event,
    /임금|체불|노동부|전화번호|URL:|DESCRIPTION:|ORGANIZER|VALARM|LOCATION|1350/,
  )
  assert.throws(() => privateCalendar(current, current, 'x\r\nLOCATION:bad'))
})
