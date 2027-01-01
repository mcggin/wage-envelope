'use client'
import { useEffect, useState } from 'react'
import { koreanWeek, validSnapshot, type Week } from '../lib/model'
import { dataNotes } from './WeekNotes'

/** The only in-page data request is identical for all visitors.
 * Check again after KST Sunday, never on a change of topic or employment status. */
export function useWeek(seed: Week) {
  const [week, set] = useState(seed)
  const [note, say] = useState(dataNotes[seed.state])
  useEffect(() => {
    let checkedWeek = '',
      lastTime = 0,
      closed = false,
      active: AbortController | undefined
    let displayed = seed
    async function sync() {
      const current = koreanWeek()
      if (closed || active || document.hidden || displayed.data.week >= current) return
      if (checkedWeek === current && Date.now() - lastTime < 600_000) return
      checkedWeek = current
      lastTime = Date.now()
      const ctrl = new AbortController()
      active = ctrl
      const slow = window.setTimeout(() => {
        if (!closed) say('새 집계 확인이 늦어지고 있어요. 저장한 자료로 계속 이용하세요.')
      }, 1500)
      const stop = window.setTimeout(() => ctrl.abort(), 9000)
      try {
        const response = await fetch('/api/week', {
          signal: ctrl.signal,
          referrerPolicy: 'no-referrer',
          credentials: 'omit',
        })
        if (!response.ok) throw Error()
        const fresh = (await response.json()) as Week
        if (
          !validSnapshot(fresh?.data) ||
          fresh.data.week > current ||
          typeof fresh.state !== 'string' ||
          !Object.hasOwn(dataNotes, fresh.state)
        )
          throw Error()
        if (!closed) {
          if (fresh.data.week >= displayed.data.week) {
            displayed = fresh
            set(fresh)
          }
          say(
            displayed.data.week < current
              ? dataNotes[fresh.state] || dataNotes.waiting
              : dataNotes[fresh.state],
          )
        }
      } catch {
        if (!closed) say(ctrl.signal.aborted ? dataNotes.timeout : dataNotes.error)
      } finally {
        clearTimeout(slow)
        clearTimeout(stop)
        active = undefined
      }
    }
    void sync()
    function check() {
      void sync()
    }
    document.addEventListener('visibilitychange', check)
    window.addEventListener('pageshow', check)
    const timer = setInterval(check, 600000)
    return () => {
      closed = true
      clearInterval(timer)
      active?.abort()
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('pageshow', check)
    }
  }, [seed])
  return { week, note }
}
