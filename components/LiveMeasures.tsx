'use client'
import { useWeek } from './useWeek'
import { Measures } from './WeekNotes'
import type { Week } from '../lib/model'

export function LiveMeasures({ seed }: { seed: Week }) {
  const { week, note } = useWeek(seed)
  return <Measures week={week} note={note} />
}
