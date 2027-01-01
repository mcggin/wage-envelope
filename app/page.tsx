import Service from '../components/Service'
import { getWeek } from '../lib/week'
export const revalidate = 21600
export default async function Home() {
  return <Service seed={await getWeek()} />
}
