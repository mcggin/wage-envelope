import { getWeek } from '../../../lib/week'

export const dynamic = 'force-static'
export const revalidate = 21600
export async function GET() {
  return Response.json(await getWeek(), {
    headers: { 'Cache-Control': 'public, max-age=600, stale-while-revalidate=3600' },
  })
}
