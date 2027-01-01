import type { Metadata } from 'next'
import './styles.css'
import { storyTitle, site, description, imagePath, repo } from '../lib/site'
import { MarkLogo } from '../components/Art'

export const viewport = { themeColor: '#f7f5ec' }
export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: { default: storyTitle + ' — 임금체불 상담의 첫마디', template: '%s · ' + storyTitle },
  description,
  alternates: { canonical: '/' },
  openGraph: {
    url: site,
    type: 'website',
    locale: 'ko_KR',
    siteName: storyTitle,
    title: storyTitle + ' — 임금체불 상담의 첫마디',
    description,
    images: [
      { url: imagePath, width: 1200, height: 630, alt: storyTitle + ' 봉투 속 첫 통화 준비표' },
    ],
  },
  twitter: { card: 'summary_large_image', title: storyTitle, description, images: [imagePath] },
  robots: { index: true, follow: true },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="preload"
          href="/fonts/letter-sans.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/letter-serif.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        <a className="skip" href="#page">
          본문으로 건너뛰기
        </a>
        <header className="mast wrap">
          <a href="/" className="brand" aria-label="빈 월급봉투 처음으로">
            <MarkLogo />빈 월급봉투
          </a>
          <nav aria-label="주요 메뉴">
            <a href="/about">자료와 근거</a>
            <a href="/demo" className="play">
              <span aria-hidden="true">▷</span> 사용법
            </a>
          </nav>
        </header>
        {children}
        <footer className="wrap tail">
          <div>
            <b>빈 월급봉투</b>
            <span>
              공식 자료를 바탕으로 만든 민간 상담 준비 도구입니다.
              <br />
              지원 여부는 기관에서 결정합니다. 이곳에서 신고가 접수되지는 않습니다.
            </span>
          </div>
          <nav aria-label="도움말">
            <a href="/about#safety">개인정보 안내</a>
            <a href="/about#offices">공식 기관</a>
            <a href={repo} target="_blank" rel="noopener noreferrer">
              소스 코드 ↗
            </a>
          </nav>
        </footer>
      </body>
    </html>
  )
}
