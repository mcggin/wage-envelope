import { notFound } from 'next/navigation'
import { getWeek } from '../../../lib/week'
import { topicIds, topics, routes } from '../../../lib/guide'
import { meta } from '../../../lib/meta'
import Service from '../../../components/Service'
export const revalidate = 21600
export const dynamicParams = false
export const generateStaticParams = () => topicIds.map((topic) => ({ topic }))
type Props = { params: Promise<{ topic: string }> }
export async function generateMetadata({ params }: Props) {
  const { topic: slug } = await params
  const id = topicIds.find((k) => k === slug)
  if (!id) notFound()
  return meta('임금체불 ' + topics[id] + ' 상담 준비', routes[id].ask, '/guide/' + id, id)
}
export default async function Topic({ params }: Props) {
  const { topic: slug } = await params
  const id = topicIds.find((k) => k === slug)
  if (!id) notFound()
  return (
    <Service
      seed={await getWeek()}
      initialTopic={id}
      initialQuestion={id === 'paper' || id === 'closed' ? 'labor' : 'lawyer'}
    />
  )
}
