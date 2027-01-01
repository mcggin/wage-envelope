'use client'
import { useRef, useState } from 'react'
import { type QuestionId, type Week } from '../lib/model'
import { type Topic } from '../lib/guide'
import { Letter } from './Letter'
import Note from './Note'
import { useWeek } from './useWeek'
import { Phone } from './Art'
import { links } from '../lib/sources'

export default function Service({
  seed,
  initialQuestion = 'lawyer',
  initialTopic,
}: {
  seed: Week
  initialQuestion?: QuestionId
  initialTopic?: Topic
}) {
  const { week, note } = useWeek(seed)
  const [q, pick] = useState(initialQuestion)
  const [service, focus] = useState<string>()
  const current = week.data.questions[q].rows.some((r) => r.service === service)
    ? service
    : undefined
  function choose(id: QuestionId) {
    pick(id)
    focus(undefined)
  }
  const [open, reveal] = useState(!!initialTopic)
  const section = useRef<HTMLElement>(null)
  function go(value: boolean) {
    reveal(value)
    if (!value) choose(initialQuestion)
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'instant' })
      section.current?.focus({ preventScroll: true })
    })
  }
  return (
    <main className="wrap" tabIndex={-1} id="page" ref={section}>
      {note && (
        <p className={'weekNote ' + (week.state === 'saved' ? 'archived' : '')} role="status">
          {note}
        </p>
      )}
      {open ? (
        <Note
          q={q}
          week={week}
          first={initialTopic ?? 'start'}
          service={current}
          focus={focus}
          back={() => go(false)}
          switchQ={() => choose(q === 'lawyer' ? 'labor' : 'lawyer')}
        />
      ) : (
        <Letter
          week={week}
          q={q}
          change={choose}
          service={current}
          focus={focus}
          open={() => go(true)}
        />
      )}
      {!open && (
        <aside className="fast">
          <div>
            <Phone />
            <span>바로 상담하려면</span>
            <a href="tel:1350">1350</a>
            <small>고용노동부 · 평일 09:00–18:00 · 유료</small>
          </div>
          <a className="under" href={links.complaint} target="_blank" rel="noreferrer">
            노동포털 진정서 ↗
          </a>
        </aside>
      )}
      <noscript>
        상황 선택과 준비표 저장에는 자바스크립트가 필요해요.{' '}
        <a href="/about#offices">공식 상담 기관으로 이동</a>
      </noscript>
    </main>
  )
}
