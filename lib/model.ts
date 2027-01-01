/** Client safe. No project credentials or raw answers belong here. */
export const questions = {
  lawyer: {
    short: '변호사',
    title: '임금체불 사건 잘 해결해 주는 노동 전문 변호사 추천해 줘',
    slug: 'legal-labor-best-unpaid-wages',
    category: 'services-legal-labor',
    topic: '노동 전문 변호사',
  },
  labor: {
    short: '노무법인',
    title: '월급 못 받았을 때 도움받기 좋은 노무법인 어디야?',
    slug: 'unpaid-wages-labor-law-firms',
    category: 'services-professional-labor',
    topic: '노무법인',
  },
} as const
export type QuestionId = keyof typeof questions
export const ids = Object.keys(questions) as QuestionId[]
export const GEN = 'https://www.genrank.com/ko-kr'
export const sourceURL = (id: QuestionId) => GEN + '/q/' + questions[id].slug
export const marks = {
  petition: '진정',
  laborPhone: '1350',
  legal: '법률구조공단',
  legalPhone: '132',
  threshold: '400만 원 미만',
  payment: '대지급금·체당금',
  agencyPhone: '1588-0075',
  certificate: '체불 관련 확인서',
  youth: '청소년·청년근로권익센터',
  youthPhone: '1644-3119',
  help: '대지급금 조력지원',
} as const
export type Mark = keyof typeof marks
export const markIds = Object.keys(marks) as Mark[]
export type Answer = { service: string; found: Mark[] }
export type Rows = { rows: Answer[]; skipped: number }
export type Snapshot = { week: string; questions: Record<QuestionId, Rows> }
export type DataState = 'official' | 'saved' | 'waiting' | 'timeout' | 'empty' | 'error'
export type Week = { data: Snapshot; state: DataState }
export const koreanWeek = (d = new Date()) => {
  const t = new Date(d.getTime() + 9 * 3600_000)
  t.setUTCDate(t.getUTCDate() - t.getUTCDay())
  return t.toISOString().slice(0, 10)
}
export const labelWeek = (v: string) => v.replaceAll('-', '.')
export const hits = (rows: Answer[], key: Mark) =>
  rows.reduce((n, row) => n + Number(row.found.includes(key)), 0)
export const allRows = (week: Snapshot) => ids.flatMap((i) => week.questions[i].rows)
export const firstGap = (rows: Answer[], options: [Mark, ...Mark[]]) =>
  options.reduce((p, k) => (hits(rows, k) < hits(rows, p) ? k : p), options[0])

export function validSnapshot(val: unknown): val is Snapshot {
  const s = val as Snapshot | undefined
  if (!s || typeof s.week !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.week)) return false
  const day = new Date(s.week)
  if (day.getUTCDay() !== 0 || day.toISOString().slice(0, 10) !== s.week) return false
  return ids.every((i) => {
    const q = s.questions?.[i]
    return (
      !!q &&
      Array.isArray(q.rows) &&
      q.rows.length > 0 &&
      q.rows.length <= 32 &&
      Number.isInteger(q.skipped) &&
      q.skipped >= 0 &&
      q.rows.every(
        (r) =>
          r &&
          typeof r.service === 'string' &&
          r.service.trim().length > 0 &&
          r.service.length <= 45 &&
          Array.isArray(r.found) &&
          new Set(r.found).size === r.found.length &&
          r.found.every((x) => markIds.includes(x)),
      ) &&
      new Set(q.rows.map((r) => r.service)).size === q.rows.length
    )
  })
}
