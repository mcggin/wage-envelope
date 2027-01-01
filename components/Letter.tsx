'use client'
import { useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Credit, Ledger, Stubs, type FocusProps } from './WeekNotes'
import { Arrow, Pencil, Scissors, Skyline, Wax } from './Art'
import { hits, ids, questions, type Week, type QuestionId } from '../lib/model'

export function LabSlip({
  week,
  q,
  onChange,
  service,
  focus,
  open,
}: {
  week: Week
  q: QuestionId
  onChange: (q: QuestionId) => void
  open: () => void
} & FocusProps) {
  const rows = week.data.questions[q].rows
  return (
    <section className="labslip" aria-label="추천 질문에 따른 답변 차이">
      <div className="qpick">
        <span>AI에 물은 말</span>
        <div>
          {ids.map((id) => (
            <button key={id} type="button" aria-pressed={id === q} onClick={() => onChange(id)}>
              {questions[id].short} 추천
            </button>
          ))}
        </div>
      </div>
      <div className="finding" aria-live="polite" aria-atomic="true">
        <span>
          답변 {rows.length}건 중 ‘진정’은 {hits(rows, 'petition')}건,
        </span>
        <span>
          전화번호 <b>1350</b>은 <em>{hits(rows, 'laborPhone')}건</em>
          <Stubs rows={rows} metric="laborPhone" />
        </span>
      </div>
      <Credit week={week} id={q} />
      <Ledger week={week} id={q} service={service} focus={focus} />
      {service && (
        <button className="useThis" type="button" onClick={open}>
          {service} 답변으로 첫마디 보기 →
        </button>
      )}
    </section>
  )
}

function Envelope({ advance }: { advance: () => void }) {
  const [rip, setRip] = useState(0)
  const [out, leave] = useState(false)
  const drag = useRef<{ id: number; x: number; w: number } | null>(null)
  const moving = useRef(false)
  const blockClick = useRef(false)
  function expose() {
    if (moving.current) return
    moving.current = true
    setRip(1)
    leave(true)
    window.setTimeout(advance, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 680)
  }
  function start(e: PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0 || drag.current || moving.current) return
    blockClick.current = false
    drag.current = { id: e.pointerId, x: e.clientX, w: e.currentTarget.clientWidth }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function move(e: PointerEvent) {
    const active = drag.current
    if (!active || e.pointerId !== active.id || moving.current) return
    const dx = e.clientX - active.x
    if (Math.abs(dx) > 8) blockClick.current = true
    setRip(Math.max(0, Math.min(1, (dx / active.w) * 1.45)))
  }
  function end(e: PointerEvent) {
    const active = drag.current
    if (!active || e.pointerId !== active.id) return
    drag.current = null
    if (e.type === 'pointercancel' || e.type === 'lostpointercapture') {
      blockClick.current = true
      setRip(0)
      return
    }
    if (e.clientX - active.x > active.w * 0.37) expose()
    else setRip(0)
  }
  return (
    <div
      className={'pack' + (out ? ' open' : '') + (rip > 0 ? ' pulled' : '')}
      style={{ '--rip': rip } as CSSProperties}
    >
      <Pencil />
      <div className="paperBehind" aria-hidden="true">
        <span>통화 전에 읽을 한 장</span>
        <small>상담 연락처 / 첫마디 / 준비 자료</small>
        <div />
        <div />
        <div />
      </div>
      <div className="env">
        <div aria-hidden="true" className="insideSheet">
          <b>첫 통화 준비표</b>
          <span>상담용 · 개인 보관</span>
        </div>
        <div className="envFace" aria-hidden="true">
          <div className="edge" />
          <div className="tinyName">급여명세서 동봉용</div>
          <div className="envTitle">월 급 봉 투</div>
          <div className="addressee">
            받는 분 <span>일한 당신에게</span>
          </div>
          <Wax />
          <Skyline />
          <div className="printMark">
            급여 미지급분 <i /> 01
          </div>
        </div>
        <div className="topPaper" aria-hidden="true" />
        <button
          type="button"
          className="tear"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onLostPointerCapture={end}
          onClick={(e) => {
            if (!blockClick.current || e.detail === 0) expose()
            blockClick.current = false
          }}
          aria-label="누르거나 밀어서 뜯기. 봉투를 오른쪽으로 밀어 첫 통화 준비표 열기"
        >
          <span className="cutLine">
            <i />
          </span>
          <span className="handle">
            <Scissors />
          </span>
          <span className="cutWords">누르거나 밀어서 뜯기</span>
          <Arrow />
        </button>
        <div className="foldBottom" aria-hidden="true" />
      </div>
    </div>
  )
}

type Props = {
  week: Week
  q: QuestionId
  change: (q: QuestionId) => void
  open: () => void
} & FocusProps
export function Letter({ week, q, change, open, service, focus }: Props) {
  return (
    <article className="opening">
      <div className="greet">
        <p className="kicker">
          <i />
          임금체불 상담 준비
        </p>
        <h1>
          월급을 못 받았어요.
          <br />
          <span>어디에 전화하죠?</span>
        </h1>
        <p className="subhead">
          봉투를 뜯으면 내 상황에 맞는 상담 번호와
          <br className="wide" /> 전화로 읽을 첫마디가 나와요.
        </p>
      </div>
      <div className="desk">
        <Envelope advance={open} />
        <button type="button" className="shortcut" onClick={open}>
          바로 첫마디 보기 <Arrow />
        </button>
      </div>
      <LabSlip week={week} open={open} q={q} onChange={change} service={service} focus={focus} />
    </article>
  )
}
