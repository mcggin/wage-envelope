import { notFound } from 'next/navigation'
import { ids, questions } from '../../../lib/model'
import { getWeek } from '../../../lib/week'
import { meta } from '../../../lib/meta'
import Service from '../../../components/Service'
export const revalidate = 21600
export const dynamicParams = false
export const generateStaticParams = () => ids.map((id) => ({ slug: questions[id].slug }))
type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  const id = ids.find((k) => questions[k].slug === slug)
  if (!id) notFound()
  return meta(
    '임금체불 ' + questions[id].short + ' 추천을 받은 뒤',
    '“' +
      questions[id].title +
      '”에 대한 GenRank.com 측정 답변에서 상담 전에 보충할 말을 찾습니다.',
    '/q/' + slug,
    id,
  )
}
export default async function Question({ params }: Props) {
  const { slug } = await params
  const id = ids.find((k) => questions[k].slug === slug)
  if (!id) notFound()
  return <Service seed={await getWeek()} initialQuestion={id} />
}
