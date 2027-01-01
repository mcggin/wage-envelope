import type { Topic } from '../lib/guide'

const next: Record<Topic, [Topic, string]> = {
  start: ['filed', '진정을 접수했어요'],
  filed: ['paper', '체불 확인서를 받았어요'],
  paper: ['legal', '소송 비용도 궁금해요'],
  legal: ['paper', '받은 확인서로 대지급금도 문의할래요'],
  youth: ['filed', '진정을 접수했어요'],
  closed: ['filed', '진정을 접수했어요'],
}
export const plans = {
  retry: '다시 전화하기',
  materials: '요청받은 자료 챙기기',
  office: '공식 절차 확인하기',
} as const
export type Plan = keyof typeof plans

/** The user can mark a next task after a call, without entering case details. */
export function AfterCall({
  topic,
  plan,
  choose,
  save,
  busy,
  change,
  show,
  action,
}: {
  topic: Topic
  plan?: Plan
  choose: (plan?: Plan) => void
  save: () => void
  busy: boolean
  change: (topic: Topic) => void
  show: (target: 'time' | 'list') => void
  action: [string, string]
}) {
  const [follow, caption] = next[topic]
  return (
    <details className="afterCall">
      <summary>통화가 끝났다면{plan ? ' · ' + plans[plan] : ' · 다음 할 일 남기기'}</summary>
      <p>약속한 일이 있나요? 하나를 고르면 준비표에 같이 적어 드려요.</p>
      <div className="planChoices">
        {(Object.keys(plans) as Plan[]).map((id) => (
          <button
            type="button"
            key={id}
            aria-pressed={id === plan}
            onClick={() => choose(id === plan ? undefined : id)}
          >
            {plans[id]}
          </button>
        ))}
      </div>
      {plan && (
        <div className="planLinks">
          {plan === 'office' ? (
            <a className="under" href={action[1]} rel="noreferrer" target="_blank">
              {action[0]} ↗
            </a>
          ) : (
            <button
              type="button"
              className="under"
              onClick={() => show(plan === 'retry' ? 'time' : 'list')}
            >
              {plan === 'retry' ? '전화 정보와 일정 보기' : '자료 다시 체크하기'} ↑
            </button>
          )}
          <button type="button" disabled={busy} className="under" onClick={save}>
            {busy ? '그리는 중…' : '할 일과 함께 저장 ↓'}
          </button>
        </div>
      )}
      <button type="button" className="continue" onClick={() => change(follow)}>
        {caption} <span>다음 준비표 →</span>
      </button>
    </details>
  )
}
