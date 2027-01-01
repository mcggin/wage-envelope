/** Public holidays only, Korea Astronomy and Space Science Institute 2027 calendar.
 * Never infer an agency reservation, closure or filing deadline from this list. */
export const holidays = new Set([
  '01-01',
  '02-06',
  '02-07',
  '02-08',
  '02-09',
  '03-01',
  '05-01',
  '05-03',
  '05-05',
  '05-13',
  '06-06',
  '07-17',
  '07-19',
  '08-15',
  '08-16',
  '09-14',
  '09-15',
  '09-16',
  '10-03',
  '10-04',
  '10-09',
  '10-11',
  '12-25',
  '12-27',
])
export type Pref = 'next' | 'morning' | 'afternoon'
export const preferences: Record<Pref, string> = {
  next: '가장 가까운 때',
  morning: '오전',
  afternoon: '오후',
}
const KST = 9 * 3600_000,
  minute = 60_000
export const scope = 'https://astro.kasi.re.kr/kor/life/post/calendarData?year=2027'
export function suggest(phone: string, now: Date, pref: Pref = 'next') {
  // Leave ten minutes to prepare, round forward, reserve ten minutes. Conservatively
  // skip 12–13 even for the full-day hotline. 132 closes ten minutes earlier.
  const base = Math.ceil((now.getTime() + KST + 10 * minute) / (10 * minute)) * 10 * minute
  const offset = phone === '132' ? 10 : 0
  const latest = phone === '1588-0075' ? 17 * 60 : 18 * 60 - offset
  const earliest = phone === '1588-0075' ? 10 * 60 : 9 * 60
  for (let slot = base; slot < base + 14 * 86400_000; slot += 10 * minute) {
    const local = new Date(slot)
    if (local.getUTCFullYear() !== 2027) return null
    const weekday = local.getUTCDay()
    if (!weekday || weekday === 6 || holidays.has(local.toISOString().slice(5, 10))) continue
    const at = local.getUTCHours() * 60 + local.getUTCMinutes()
    const morning = at >= earliest && at + 10 <= 720 - offset && pref !== 'afternoon'
    const afternoon = at >= 780 && at + 10 <= latest && pref !== 'morning'
    if (!morning && !afternoon) continue
    return {
      utc: new Date(slot - KST),
      label:
        local.getUTCMonth() +
        1 +
        '월 ' +
        local.getUTCDate() +
        '일(' +
        '일월화수목금토'[weekday] +
        ') ' +
        local.toISOString().slice(11, 16),
    }
  }
  return null
}
function icalTime(date: Date) {
  return date.toISOString().slice(0, 19).replaceAll('-', '').replaceAll(':', '') + 'Z'
}
export function privateCalendar(start: Date, now: Date, uid: string) {
  if (!/^[a-z0-9-]+$/i.test(uid)) throw Error('Invalid event id')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Personal//Call Note//KO',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:' + uid + '@local.invalid',
    'DTSTAMP:' + icalTime(now),
    'DTSTART:' + icalTime(start),
    'DTEND:' + icalTime(new Date(start.getTime() + 10 * minute)),
    'SUMMARY:전화할 일',
    'CLASS:PRIVATE',
    'TRANSP:TRANSPARENT',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}
