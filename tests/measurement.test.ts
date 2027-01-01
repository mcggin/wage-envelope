import test from 'node:test'
import assert from 'node:assert/strict'
import {
  detect,
  makeReader,
  summarize,
  readWeek,
  resolveWeek,
  MeasurementError,
  type Reader,
} from '../lib/extract'
import {
  type QuestionId,
  type Snapshot,
  questions,
  validSnapshot,
  koreanWeek,
  allRows,
  hits,
  firstGap,
  ids,
} from '../lib/model'
import saved from '../data/week.json'

function fixture(id: QuestionId = 'lawyer', week = '2026-12-27') {
  return {
    week_start: week,
    meta: { scope: 'national', language: 'ko', week_start: week },
    question: {
      slug: questions[id].slug,
      categories: [questions[id].category],
      text: questions[id].title,
    },
    responses: [
      {
        status: 'ok',
        week_start: week,
        model_id: 'openai/test',
        response_text: '연락처 1350. 진정을 접수합니다.',
      },
    ],
  }
}
const data = saved as Snapshot
const good: Reader = async (id) => fixture(id)
test('Korea rolls over at Sunday midnight, regardless of the server time zone', () => {
  assert.equal(koreanWeek(new Date('2027-01-02T14:59:59Z')), '2026-12-27')
  assert.equal(koreanWeek(new Date('2027-01-02T15:00:00Z')), '2027-01-03')
})
test('A term counts once per answer, including full-width digits and markdown', () => {
  assert.deepEqual(
    detect('**진정** 진정 １３５０, 1350, 13\u200b2 (대한법률 구조 공단) 400 만 원 미만'),
    ['petition', 'laborPhone', 'legal', 'legalPhone', 'threshold'],
  )
  assert.deepEqual(detect('4,000,000원 미만. 체당금과 근로복지공단 1588–0075, 사업주 확인서'), [
    'threshold',
    'payment',
    'agencyPhone',
    'certificate',
  ])
  assert.deepEqual(detect('청소년·청년근로권익센터 1644 3119. 대지급금 등 조력지원'), [
    'payment',
    'youth',
    'youthPhone',
    'help',
  ])
})
test('Links, citation numbers, substrings of longer numbers and unrelated amounts do not count', () => {
  assert.deepEqual(
    detect(
      'https://some.invalid/1350/132/진정 [132] [1350] 21350 13255 1400만원 미만, 400만 원 이상',
    ),
    [],
  )
  assert.deepEqual(detect('사업장 확인서. 체불. 보고서와 확인서'), [])
  assert.deepEqual(detect('일반 상담'), [])
})
test('Only OK, same-week, nonblank answers enter the denominator', () => {
  const raw = fixture()
  const sample = raw.responses[0]
  raw.responses.push(
    { ...sample, status: 'blocked' },
    { ...sample, week_start: '2026-12-20' },
    { ...sample, response_text: ' ' },
  )
  const result = summarize(raw, 'lawyer')
  assert.deepEqual(result.data, {
    rows: [{ service: 'ChatGPT', found: ['petition', 'laborPhone'] }],
    skipped: 3,
  })
  assert.ok(!JSON.stringify(result).includes(sample.response_text))
  assert.ok(!JSON.stringify(result).includes(sample.model_id))
})
test('Different model IDs under the same provider keep distinct labels', () => {
  const r = fixture()
  r.responses.push({ ...r.responses[0], model_id: 'openai/another' })
  assert.equal(new Set(summarize(r, 'lawyer').data.rows.map((r) => r.service)).size, 2)
})
test('Repeated model IDs, different questions, wrong language or scope and ambiguous dates fail closed', () => {
  const f = fixture()
  for (const value of [
    null,
    {},
    fixture('labor'),
    fixture('lawyer', '2026-12-28'),
    fixture('lawyer', '2026-02-31'),
    { ...f, responses: [...f.responses, ...f.responses] },
    { ...f, question: { ...f.question, text: '교체된 질문' } },
    { ...f, meta: { ...f.meta, scope: 'region' } },
    { ...f, meta: { ...f.meta, language: 'en' } },
    { ...f, meta: { ...f.meta, week_start: '2026-12-20' } },
    { ...f, question: { ...f.question, categories: [] } },
  ]) {
    assert.throws(() => summarize(value, 'lawyer'), MeasurementError)
  }
})
test('Bundled summary is valid, compact and contains no original answer fields', () => {
  assert.ok(validSnapshot(saved))
  assert.deepEqual(Object.keys(saved.questions).sort(), [...ids].sort())
  assert.ok(allRows(data).length >= 2)
  assert.equal(JSON.stringify(data).match(/response_text|Authorization|model_id|https?:/), null)
  for (const row of allRows(data)) assert.deepEqual(Object.keys(row).sort(), ['found', 'service'])
  const rows = allRows(data)
  assert.ok(hits(rows, 'petition') <= rows.length)
  assert.equal(
    firstGap([{ service: 'A', found: ['legal'] }], ['legal', 'payment', 'threshold']),
    'payment',
  )
})
test('Malformed local payloads are rejected before display', () => {
  for (const x of [
    null,
    {},
    { week: '2027-13-51' },
    { ...saved, week: '2027-01-01' },
    { ...saved, questions: {} },
  ])
    assert.equal(validSnapshot(x), false)
  for (const rows of [
    [],
    [null],
    [{ service: 'A', found: ['invalid'] }],
    [{ service: 'A', found: ['legal', 'legal'] }],
    [{ service: '', found: [] }],
  ])
    assert.equal(
      validSnapshot({ ...saved, questions: { ...saved.questions, labor: { rows, skipped: 0 } } }),
      false,
    )
})
test('Advance only when both API responses cover the same week', async () => {
  const old = await readWeek(good, '2026-12-27')
  const newer: Reader = async (id) => fixture(id, '2027-01-03')
  const split: Reader = async (id) => fixture(id, id === 'lawyer' ? '2026-12-27' : '2027-01-03')
  assert.equal((await resolveWeek(old, good, '2026-12-27')).state, 'official')
  assert.equal((await resolveWeek(old, good, '2027-01-03')).state, 'waiting')
  assert.deepEqual(await resolveWeek(old, split, '2027-01-03'), { state: 'waiting', data: old })
  assert.deepEqual(await resolveWeek(old, newer, '2026-12-27'), { state: 'error', data: old })
  assert.equal((await resolveWeek(old, newer, '2027-01-03')).data.week, '2027-01-03')
  assert.equal(
    (await resolveWeek(old, async (id) => fixture(id, '2026-12-20'), '2027-01-03')).data.week,
    old.week,
  )
})
test('Offline, empty, timeout, connection and quota failures retain the working copy', async () => {
  assert.deepEqual(await resolveWeek(data), { state: 'saved', data })
  const empty: Reader = async (id) => ({ ...fixture(id), responses: [] })
  assert.deepEqual(await resolveWeek(data, empty), { state: 'empty', data })
  for (const [failure, expected] of [
    [new DOMException('late', 'TimeoutError'), 'timeout'],
    [new Error('private provider error'), 'error'],
  ] as const) {
    const host = makeReader('test', async () => {
      throw failure
    })
    assert.deepEqual(await resolveWeek(data, host), { state: expected, data })
  }
  const rejected = makeReader('test', async () => new Response('Private error', { status: 429 }))
  assert.deepEqual(await resolveWeek(data, rejected), { state: 'error', data })
})
test('Exactly two documented paths, one server header, no user input in the network request', async () => {
  const calls: string[] = []
  const fake = makeReader('test', async (u, opts) => {
    const url = new URL(String(u))
    assert.equal(url.origin, 'https://www.genrank.com')
    assert.equal(url.search, '?language=ko')
    assert.equal(opts?.redirect, 'error')
    assert.equal(opts?.cache, 'no-store')
    assert.equal(new Headers(opts?.headers).get('Authorization'), 'Bearer test')
    assert.equal(opts?.body, undefined)
    const id = ids.find(
      (k) => url.pathname === '/api/v2/questions/' + questions[k].slug + '/results',
    )
    assert.ok(id)
    calls.push(id)
    return Response.json(fixture(id))
  })
  await readWeek(fake, '2026-12-27')
  assert.deepEqual(calls.sort(), [...ids].sort())
})
