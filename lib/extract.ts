import {
  type QuestionId,
  type Mark,
  type Snapshot,
  type Rows,
  type Answer,
  type DataState,
  type Week,
  questions,
  ids,
  koreanWeek,
  validSnapshot,
} from './model'

export class MeasurementError extends Error {
  constructor(readonly code: 'timeout' | 'empty' | 'error' | 'waiting') {
    super(code)
  }
}

type ResponseCell = {
  status?: unknown
  week_start?: unknown
  model_id?: unknown
  response_text?: unknown
}
type ApiResult = {
  week_start?: string
  question?: { slug?: string; text?: string; categories?: string[] }
  meta?: { language?: string; scope?: string; week_start?: string }
  responses?: ResponseCell[]
}

/** Do not count digits in hidden source URLs, explanatory URLs or citations. */
export function detect(body: string): Mark[] {
  const line = body
    .normalize('NFKC')
    .replace(/https?:\/\/[^\s)\]>]+/gi, ' ')
    .replace(/\[\d+\]|\*\*|__|\u2060|\u200B/g, '')
    .replace(/\s+/g, ' ')
  const phone = (p: string) => new RegExp('(?<![0-9])' + p + '(?![0-9])').test(line)
  const out: Mark[] = []
  if (/진정/.test(line)) out.push('petition')
  if (phone('1350')) out.push('laborPhone')
  if (/법률\s*구조\s*공단/.test(line)) out.push('legal')
  if (phone('132')) out.push('legalPhone')
  if (/(?<![0-9])(?:400\s*만|4[,\s]?000[,\s]?000)\s*원?\s*미만/.test(line)) out.push('threshold')
  if (/대지급금|체당금/.test(line)) out.push('payment')
  if (phone('1588[.\\s\\-–]?0075')) out.push('agencyPhone')
  if (/체불[^.?!]{0,25}확인서|사업주\s*확인서/.test(line)) out.push('certificate')
  if (/(?:청소년|청년)\s*(?:[·ㆍ・/\s]*청년)?\s*근로\s*권익\s*센터/.test(line)) out.push('youth')
  if (phone('1644[.\\s\\-–]?3119')) out.push('youthPhone')
  if (/대지급금[^.?!]{0,16}조력\s*지원|조력\s*지원[^.?!]{0,16}대지급금/.test(line)) out.push('help')
  return out
}

function service(id: string, i: number) {
  if (id.includes('google-ai-overview')) return '구글 AI 개요'
  if (id.includes('naver-ai-mode')) return '네이버 AI탭'
  if (id.includes('naver-ai-overview')) return '네이버 AI 브리핑'
  if (id.startsWith('openai/')) return 'ChatGPT'
  if (id.startsWith('google/')) return 'Gemini'
  if (id.startsWith('anthropic/')) return 'Claude'
  return '응답 경로 ' + (i + 1)
}
export function summarize(raw: unknown, id: QuestionId) {
  const d = raw as ApiResult
  const week = d?.week_start
  if (
    !week ||
    !/^\d{4}-\d{2}-\d{2}$/.test(week) ||
    Number.isNaN(Date.parse(week)) ||
    new Date(week).toISOString().slice(0, 10) !== week ||
    new Date(week).getUTCDay() !== 0 ||
    d.meta?.language !== 'ko' ||
    d.meta.scope !== 'national' ||
    d.question?.slug !== questions[id].slug ||
    d.meta.week_start !== week ||
    d.question.text !== questions[id].title ||
    !Array.isArray(d.question.categories) ||
    !d.question.categories.includes(questions[id].category) ||
    !Array.isArray(d.responses)
  )
    throw new MeasurementError('error')
  const seen = new Set<string>()
  const rows: Answer[] = []
  for (const r of d.responses) {
    if (
      r?.status !== 'ok' ||
      r.week_start !== week ||
      typeof r.response_text !== 'string' ||
      !r.response_text.trim()
    )
      continue
    if (typeof r.model_id !== 'string' || !r.model_id || seen.has(r.model_id))
      throw new MeasurementError('error')
    seen.add(r.model_id)
    const name = service(r.model_id, rows.length)
    let label = name,
      suffix = 2
    while (rows.some((s) => s.service === label)) label = name + ' ' + suffix++
    rows.push({ service: label, found: detect(r.response_text) })
  }
  if (rows.length === 0) throw new MeasurementError('empty')
  const data: Rows = { rows, skipped: d.responses.length - rows.length }
  return { week, data }
}
export type Reader = (id: QuestionId) => Promise<unknown>
export function makeReader(key: string, fetcher = fetch, timeout = 7000): Reader {
  return async (id: QuestionId) => {
    if (!key) throw new MeasurementError('error')
    const url =
      'https://www.genrank.com/api/v2/questions/' + questions[id].slug + '/results?language=ko'
    try {
      const res = await fetcher(url, {
        headers: { Authorization: 'Bearer ' + key },
        redirect: 'error',
        signal: AbortSignal.timeout(timeout),
        cache: 'no-store',
      })
      if (!res.ok) throw new MeasurementError('error')
      return await res.json()
    } catch (err) {
      if (err instanceof Error && ['TimeoutError', 'AbortError'].includes(err.name))
        throw new MeasurementError('timeout')
      throw new MeasurementError('error')
    }
  }
}
export async function readWeek(read: Reader, ceiling = koreanWeek()): Promise<Snapshot> {
  const [lawyer, labor] = await Promise.all(ids.map(async (id) => summarize(await read(id), id)))
  if (lawyer.week !== labor.week) throw new MeasurementError('waiting')
  const output = { week: lawyer.week, questions: { lawyer: lawyer.data, labor: labor.data } }
  if (!validSnapshot(output) || lawyer.week > ceiling) throw new MeasurementError('error')
  return output
}
export async function resolveWeek(
  snapshot: Snapshot,
  reader?: Reader,
  now = koreanWeek(),
): Promise<Week> {
  if (!reader) return { state: 'saved', data: snapshot }
  try {
    const data = await readWeek(reader, now)
    if (data.week < snapshot.week) throw new MeasurementError('waiting')
    return { data, state: data.week < now ? 'waiting' : 'official' }
  } catch (err) {
    const state: DataState = err instanceof MeasurementError ? err.code : 'error'
    return { data: snapshot, state }
  }
}
