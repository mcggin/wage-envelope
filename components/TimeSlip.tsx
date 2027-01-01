'use client'
import { useEffect, useState } from 'react'
import { preferences, privateCalendar, scope, suggest, type Pref } from '../lib/calendar'
export function TimeSlip({ phone }: { phone: string }) {
  const [now, setTime] = useState<Date | null>(null)
  const [pref, choose] = useState<Pref>('next')
  const [status, say] = useState('')
  useEffect(() => {
    const tick = () => setTime(new Date())
    tick()
    document.addEventListener('visibilitychange', tick)
    const clock = setInterval(tick, 30000)
    return () => {
      clearInterval(clock)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  const slot = now && suggest(phone, now, pref)
  if (!slot) return null
  function getFile() {
    if (!slot) return
    const current = new Date()
    if (slot.utc.getTime() <= current.getTime()) {
      setTime(current)
      say('시간이 지나 새 시각을 골랐어요. 다시 눌러 주세요.')
      return
    }
    try {
      const ics = privateCalendar(slot.utc, current, crypto.randomUUID())
      const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
      const el = document.createElement('a')
      el.href = url
      el.download = '전화할일.ics'
      document.body.append(el)
      el.click()
      el.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 30000)
      say('내려받은 일정 파일을 열어 캘린더에 추가하세요.')
    } catch {
      say('일정 파일을 만들지 못했어요. 위 시간을 직접 메모해 주세요.')
    }
  }
  return (
    <details
      className="when"
      onToggle={(e) => {
        if (e.currentTarget.open) setTime(new Date())
      }}
    >
      <summary>
        <span>전화할 시간 찾기</span> <b>{slot.label}</b>
      </summary>
      <div className="pref">
        {(Object.keys(preferences) as Pref[]).map((k) => (
          <button
            type="button"
            key={k}
            aria-pressed={pref === k}
            onClick={() => {
              choose(k)
              say('')
              setTime(new Date())
            }}
          >
            {preferences[k]}
          </button>
        ))}
      </div>
      <p>
        한국 시각으로 10분 뒤부터 통화할 시간을 제안해요. 주말·
        <a href={scope} target="_blank" rel="noreferrer">
          2027년 공휴일
        </a>
        과 점심시간을 뺐어요.{' '}
        {phone === '1588-0075' ? '이 번호는 10~17시 중 개인 일정만 제안해요. ' : ''}기관 예약은 되지
        않으며 실제 운영은 다를 수 있어요.
      </p>
      <button className="cal" type="button" onClick={getFile}>
        ‘전화할 일’로 달력에 담기 ↓
      </button>
      <p>일정에 기관명, 번호, 상담 내용은 들어가지 않아요.</p>
      <div role="status">{status}</div>
    </details>
  )
}
