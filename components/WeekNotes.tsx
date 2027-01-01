import {
  GEN,
  ids,
  hits,
  allRows,
  labelWeek,
  markIds,
  marks,
  questions,
  sourceURL,
  type Answer,
  type Mark,
  type QuestionId,
  type Week,
} from '../lib/model'
import { links } from '../lib/sources'

export const dataNotes = {
  official: '',
  saved: '저장해 둔 측정 주 자료를 보고 있어요.',
  timeout: 'GenRank 응답이 늦어 마지막 집계를 사용해요.',
  empty: '이번 주 유효한 답변이 없어 마지막 집계를 사용해요.',
  waiting: '두 질문의 새 주 자료가 아직 모두 준비되지 않았어요. 이전 집계로 볼 수 있어요.',
  error: '새 자료를 불러오지 못해 저장된 집계를 사용해요.',
}

export function Credit({ week, id }: { week: Week; id: QuestionId }) {
  return (
    <div className="credit">
      <a target="_blank" rel="noreferrer" href={sourceURL(id)}>
        출처: GenRank.com ↗
      </a>
      <span>측정 주 {labelWeek(week.data.week)} 시작</span>
    </div>
  )
}

export function Stubs({ rows, metric }: { rows: Answer[]; metric: Mark }) {
  return (
    <span className="stubs" aria-hidden="true">
      {rows.map((r, i) => (
        <i key={i} className={r.found.includes(metric) ? 'inked' : ''}>
          {r.found.includes(metric) ? '✓' : '–'}
        </i>
      ))}
    </span>
  )
}
export type FocusProps = { service?: string; focus: (key?: string) => void }
export function Ledger({
  week,
  id,
  metric = 'laborPhone',
  service,
  focus,
}: { week: Week; id: QuestionId; metric?: Mark } & FocusProps) {
  const { rows, skipped } = week.data.questions[id]
  return (
    <details className="ledger">
      <summary>
        {service ? service + ' 답변을 선택했어요' : '어느 답변에 있나요? 직접 고르기'}
      </summary>
      <p>“{questions[id].title}”</p>
      <p>
        답변을 고르면, 거기서 찾지 못한 표현을 통화 대본에 먼저 보충해요. 언제든 다시 눌러 선택을 풀
        수 있어요.
      </p>
      <ul>
        {rows.map((r, i) => (
          <li key={i}>
            <button
              type="button"
              aria-pressed={r.service === service}
              onClick={() => focus(service === r.service ? undefined : r.service)}
            >
              <span>{r.service}</span>
              <b>{r.found.includes(metric) ? marks[metric] + ' 표기' : '미검출'}</b>
            </button>
          </li>
        ))}
      </ul>
      {service && (
        <button className="under unpick" onClick={() => focus(undefined)}>
          답변 전체로 돌아가기
        </button>
      )}
      <p>
        한국어 전국 답변에서 ‘{marks[metric]}’ 표현을 찾았어요. 응답당 한 번씩 셉니다. 다른 표현으로
        안내했을 수도 있어요.{skipped > 0 ? ' 제외 ' + skipped + '건.' : ''}
      </p>
      <a className="under" href={'/about#' + id} target="_blank" rel="noopener">
        전체 표와 집계 기준 ↗
      </a>
    </details>
  )
}
export function Measures({ week, note }: { week: Week; note: string }) {
  const rows = allRows(week.data)
  return (
    <section className="measure">
      <div className="badgeText">측정 주 {labelWeek(week.data.week)} 시작</div>
      <h2>두 질문, 답변 {rows.length}건</h2>
      <p>
        <b>{hits(rows, 'petition')}건</b>에서 ‘진정’이라는 글자가,{' '}
        <b>{hits(rows, 'laborPhone')}건</b>에서 ‘1350’이라는 번호가 나왔어요. 대한법률구조공단
        이름은 {hits(rows, 'legal')}건, 공단 번호 132는 {hits(rows, 'legalPhone')}건에서 찾았어요.
      </p>
      <div className="inlineSources">
        출처: GenRank.com{' '}
        {ids.map((i) => (
          <a key={i} href={sourceURL(i)} target="_blank" rel="noreferrer">
            {questions[i].short} 질문 ↗
          </a>
        ))}
      </div>
      {note && <p role="status">{note}</p>}
      <h3>무엇을 세나요?</h3>
      <p>
        <a href={links.api} target="_blank" rel="noreferrer">
          GenRank.com API v2
        </a>
        의 한국어 전국 질문 두 개에서 각 서비스가 같은 측정 주에 낸 답변 본문을 봅니다. 같은
        서비스가 두 질문에 모두 답할 수 있어요. 두 그룹의 차이가 질문 단어 때문에 생긴다고 단정하지
        않습니다.
      </p>
      <p>
        URL과 숫자 인용표시를 걷어 내고 정상 응답만 포함합니다. 전화번호는 다른 숫자에 붙지 않은 값,
        나머지는 표에 적힌 표현을 한 답변당 한 번 셉니다. ‘체불 관련 확인서’는 ‘사업주 확인서’ 또는
        ‘체불’ 근처의 ‘확인서’를, ‘대지급금 조력지원’은 두 단어가 가까이 나온 경우를 찾습니다.
        ‘400만 원 미만’은 수치 표현만 찾습니다.
      </p>
      <p>
        함께 나온 건수는 같은 답변 본문에 두 표현이 모두 있는 경우만 셉니다. 예를 들어
        ‘대지급금’이나 ‘체당금’을 언급한 답변은 {hits(rows, 'payment')}건입니다. 이 중 근로복지공단
        번호 1588-0075도 나온 건{' '}
        {hits(
          rows.filter((r) => r.found.includes('payment')),
          'agencyPhone',
        )}
        건입니다.
      </p>
      <div className="inlineSources">
        출처: GenRank.com · {labelWeek(week.data.week)} 시작 주{' '}
        {ids.map((i) => (
          <a key={i} href={sourceURL(i)} target="_blank" rel="noreferrer">
            {questions[i].short} 질문 ↗
          </a>
        ))}
      </div>
      <p>
        언급 여부는 권유나 정확성 평가가 아닙니다. 다른 말로 설명했거나 해당 주제를 묻지 않았을 수도
        있습니다. 공식 안내로 상담 창구를 정하고, 그 창구와 관련된 표현 중 덜 나온 것을 ‘더 물어볼
        말’로 제안합니다. 개별 답변을 고르면 그 답변에서 검출되지 않은 표현을 우선합니다. 빈도
        동률이면 연락처 등 미리 정한 순서로 고릅니다. 근로자 여부가 불확실할 때는 신분 확인 질문을
        먼저 넣습니다.
      </p>
      {ids.map((i) => {
        const q = questions[i],
          { rows: group, skipped } = week.data.questions[i]
        return (
          <section id={i} key={i} className="measureBlock">
            <h3>{q.title}</h3>
            <Credit week={week} id={i} />
            <p>
              유효 답변 {group.length}건 · 제외 {skipped}건 ·{' '}
              <a href={GEN + '/c/' + q.category} target="_blank" rel="noreferrer">
                {q.topic} 자료 ↗
              </a>
            </p>
            <ol className="serviceList">
              {group.map((r, k) => (
                <li key={k}>
                  {k + 1} {r.service}
                </li>
              ))}
            </ol>
            <div
              className="scroller"
              role="region"
              aria-label={q.short + ' 응답별 표기'}
              tabIndex={0}
            >
              <table>
                <caption>숫자는 위 답변 순서입니다. ● 표기 · – 미검출</caption>
                <thead>
                  <tr>
                    <th scope="col">확인한 표현</th>
                    {group.map((r, k) => (
                      <th key={k} scope="col" title={r.service}>
                        {k + 1}
                      </th>
                    ))}
                    <th scope="col">건수</th>
                  </tr>
                </thead>
                <tbody>
                  {markIds.map((m) => (
                    <tr key={m}>
                      <th scope="row">{marks[m]}</th>
                      {group.map((r, k) => (
                        <td
                          key={k}
                          aria-label={r.service + (r.found.includes(m) ? ' 표기' : ' 미검출')}
                        >
                          {r.found.includes(m) ? '●' : '–'}
                        </td>
                      ))}
                      <td>{hits(group, m)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <a className="inlineRoute" href={'/q/' + q.slug}>
              {q.short} 질문으로 봉투 열기 →
            </a>
          </section>
        )
      })}
    </section>
  )
}
