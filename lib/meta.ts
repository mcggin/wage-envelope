import type { Metadata } from 'next'
import { site, storyTitle } from './site'

export function meta(title: string, description: string, path: string, asset: string): Metadata {
  const url = site + path
  const image = site + '/share/' + asset + '.png'
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      locale: 'ko_KR',
      siteName: storyTitle,
      title,
      description,
      url,
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}
