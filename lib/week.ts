import { unstable_cache } from 'next/cache'
import { cache } from 'react'
import copy from '../data/week.json'
import { koreanWeek, type Week, validSnapshot } from './model'
import { makeReader, resolveWeek } from './extract'

/** Only the small summary enters the Next data cache. Never cache a raw API call. */
const measured = unstable_cache(
  async (edition: string): Promise<Week> => {
    if (!validSnapshot(copy)) throw new Error('Bundled weekly summary is invalid')
    const key = process.env.GENRANK_API_KEY
    return resolveWeek(copy, key ? makeReader(key) : undefined, edition)
  },
  ['wage-summary-v2'],
  { revalidate: 21600 },
)
export const getWeek = cache(() => measured(koreanWeek()))
