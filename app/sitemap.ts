import type { MetadataRoute } from 'next'
import { site } from '../lib/site'
import { questions, ids } from '../lib/model'
import { topicIds } from '../lib/guide'
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    '/',
    '/about',
    '/demo',
    ...ids.map((k) => '/q/' + questions[k].slug),
    ...topicIds.map((k) => '/guide/' + k),
  ].map((path) => ({ url: site + path }))
}
