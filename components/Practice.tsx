'use client'
import { useRef, useState } from 'react'
import type { Guide } from '../lib/guide'
import { Phone } from './Art'

export function Practice({ guide, tel }: { guide: Guide; tel: string }) {
  const [part, set] = useState(-1)
  const modal = useRef<HTMLDialogElement>(null)
  const parts = [
    ['상황부터 짧게', guide.hello],
    ['가장 궁금한 것', guide.ask],
    ['한마디 더', guide.extra],
  ]
  function turn(n: number) {
    set(n)
    modal.current?.scrollTo({ top: 0 })
  }
  function open(n: number) {
    turn(n)
    modal.current?.showModal()
  }
  const c = guide.contact
  return (
    <>
      <div className="lineLabel">
        <b>이렇게 말해 보세요</b>
        <button type="button" className="inlineButton" onClick={() => open(-1)}>
          크게 읽기
        </button>
      </div>
      <blockquote>{guide.line}</blockquote>
      <div className="afterLine" aria-live="polite">
        <strong>
          {guide.selected && !guide.override ? guide.selected + ' 기준 · ' : ''}한마디 더
        </strong>
        <p>{guide.extra}</p>
      </div>
      <button className="rehearse" onClick={() => open(0)}>
        전화 전 한 문장씩 연습하기 <span aria-hidden="true">→</span>
      </button>
      <dialog ref={modal} className="reader" aria-labelledby="bigtitle">
        <div className="dialogTop">
          <b id="bigtitle">{part < 0 ? '상담할 때 읽을 말' : '전화 전 읽기 연습'}</b>
          <button onClick={() => modal.current?.close()}>닫기 ×</button>
        </div>
        <div className="readBody">
          <b>
            {c.name} · {c.phone}
          </b>
          {part < 0 ? (
            <>
              <div aria-live="polite">
                <p>{guide.line}</p>
                <p>{guide.extra}</p>
              </div>
              <a className="route" href={tel}>
                <Phone /> {c.phone} 전화 걸기
              </a>
              <span className="hours">
                {c.hours} · {c.fee}
              </span>
              <button className="inlineButton" onClick={() => turn(0)}>
                한 문장씩 연습하기
              </button>
            </>
          ) : (
            <>
              <div className="cue" aria-live="polite" aria-atomic="true">
                <div className="counter">
                  <span>{part + 1} / 3</span> {parts[part][0]}
                </div>
                <p key={part}>{parts[part][1]}</p>
              </div>
              <div className="cueButtons">
                <button type="button" className="inlineButton" onClick={() => turn(part - 1)}>
                  {part ? '이전' : '전체 대본'}
                </button>
                <button
                  type="button"
                  className="route"
                  onClick={() => turn(part === 2 ? -1 : part + 1)}
                >
                  {part === 2 ? '전체 대본 보기' : '다음 문장 →'}
                </button>
              </div>
              <span className="hours">
                읽기 연습 중에는 전화가 연결되거나 목소리가 녹음되지 않아요.
              </span>
            </>
          )}
        </div>
      </dialog>
    </>
  )
}
