import { meta } from '../../lib/meta'
import { sourceURL, ids, questions } from '../../lib/model'
import { links } from '../../lib/sources'
import { site } from '../../lib/site'

const title = '빈 월급봉투 사용법'
const description =
  '퇴직 후 두 달 치 월급을 받지 못한 상황을 예로, 전화를 걸기 전에 대본을 연습하고 준비표를 저장하는 과정을 1분에 보여 드려요.'
const info = meta(title, description, '/demo', 'demo')
export const metadata = {
  ...info,
  openGraph: {
    ...info.openGraph,
    videos: [{ url: site + '/demo.mp4', width: 1920, height: 1080, type: 'video/mp4' }],
  },
}
export default function Demo() {
  return (
    <main className="wrap editor cinema" id="page">
      <a href="/" className="goback">
        ← 봉투로 돌아가기
      </a>
      <div className="kicker">
        <i />
        사용법 · 1분
      </div>
      <h1>전화하기 전, 한 번 읽어 봐요.</h1>
      <video
        controls
        playsInline
        preload="metadata"
        width={1920}
        height={1080}
        poster="/share/poster.png"
        aria-label={title}
      >
        <source src="/demo.mp4" type="video/mp4" />
        <track kind="captions" src="/demo.vtt" srcLang="ko" label="한국어" />
        <a href="/demo.mp4">시연 영상 MP4 열기</a>
      </video>
      <div className="videoLinks">
        <a href="/" className="inlineRoute">
          내 봉투 뜯기 →
        </a>
        <a href="/demo.mp4">영상만 열기 ↗</a>
        <a href="/demo.vtt" download>
          자막 받기
        </a>
      </div>
      <section>
        <h2>영상 속 예시</h2>
        <p>
          퇴직한 지 얼마 안 됐는데 두 달 치 월급이 밀렸습니다. AI 답변에서 ‘진정’이라는 말은 봤어도,
          전화를 걸어 무엇부터 물어볼지 막막합니다.
        </p>
        <ol>
          <li>두 추천 질문에서 1350이 나온 횟수를 확인하고 봉투를 뜯습니다.</li>
          <li>
            ‘신고 전’에서 ‘퇴직함’과 ‘두 달’을 고릅니다. 상황 설명에 이어 관할 노동관서와 준비할
            자료를 묻는 말이 나옵니다.
          </li>
          <li>
            한 문장씩 연습하고 기관에 전화할 때 볼 대본을 꺼냅니다. 자료를 체크해 이미지로 저장하고,
            나중에 통화할 시간을 달력에 담을 수 있습니다.
          </li>
        </ol>
        <p>
          예시 화면은 공개된 측정 자료와 가상의 선택을 사용했습니다. 실제 신고나 상담 연결은 하지
          않았습니다. 유료 전화이며 지원 여부는 해당 기관에서 확인합니다.
        </p>
        <h3>영상에 사용한 측정 자료</h3>
        <p>
          출처: GenRank.com · 2026.12.27 시작 주 · 한국어 전국 응답. 두 질문의 유효 답변 12건에서
          ‘진정’ 표기 12건, ‘1350’ 표기 4건입니다. 다른 표현으로도 설명했을 수 있습니다. 현재 화면은
          새 자료가 나오면 바뀝니다.
        </p>
        <nav className="inlineSources">
          {ids.map((id) => (
            <a href={sourceURL(id)} key={id} target="_blank" rel="noreferrer">
              {questions[id].short} 질문 ↗
            </a>
          ))}
          <a href={links.api} target="_blank" rel="noreferrer">
            GenRank.com API v2 ↗
          </a>
          <a href="/about#how">집계 방법</a>
        </nav>
        <p className="credits">
          앱의 실제 조작 화면을 편집했습니다. 배경음과 종이 효과음은 OpenAI Sound로 만들었습니다.
        </p>
      </section>
    </main>
  )
}
