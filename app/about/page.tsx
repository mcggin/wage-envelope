import { getWeek } from '../../lib/week'
import { checked, links, sourceGroups } from '../../lib/sources'
import { scope } from '../../lib/calendar'
import { meta } from '../../lib/meta'
import { topicIds, topics } from '../../lib/guide'
import { LiveMeasures } from '../../components/LiveMeasures'
export const metadata = meta(
  '자료와 근거',
  '임금체불 상담 창구, 공식 제도와 시각, 두 추천 질문에 나온 표현을 어떻게 확인했는지 설명합니다.',
  '/about',
  'about',
)
export const revalidate = 21600

export default async function About() {
  const data = await getWeek()
  return (
    <main id="page" className="editor wrap">
      <a className="goback" href="/">
        ← 봉투로 돌아가기
      </a>
      <p className="kicker">
        <i />
        자료와 근거
      </p>
      <h1>
        진정하라고요?
        <br />
        그럼 어디에 전화할까요?
      </h1>
      <p className="lead">
        급여가 들어오지 않아 도움을 찾는 순간, 낯선 절차에 앞서 필요한 건 전화 한 통을 시작할
        말입니다. 누구에게 어떤 질문을 할지 정리해 보세요.
      </p>
      <nav className="inlineSources">
        <a href="#offices">상담 기관 찾기</a> · <a href="#how">답변 비교</a> ·{' '}
        <a href="#safety">개인정보 안내</a>
      </nav>
      <section id="offices">
        <h2>지금 할 수 있는 일</h2>
        <p>
          한국의 임금체불 상담을 준비하는 민간 서비스입니다. 아래에서 상황을 고르면 바로 해당
          준비표가 열립니다. 전화를 거는 것과 진정서 접수는 별도입니다.
        </p>
        <ul>
          {topicIds.map((id) => (
            <li key={id}>
              <a href={'/guide/' + id}>{topics[id]} 준비표 →</a>
            </li>
          ))}
        </ul>
        <h3>연락처</h3>
        <ul>
          <li>
            <a href="tel:1350">1350</a> 고용노동부 고객상담센터 · 평일 09:00~18:00, 유료
          </li>
          <li>
            <a href="tel:132">132</a> 대한법률구조공단 · 평일 09:00~11:50 / 13:00~17:50, 발신자
            통화료 부담
          </li>
          <li>
            <a href="tel:16443119">1644-3119</a> 청소년·청년근로권익센터 · 만 15~34세, 평일
            09:00~12:00 / 13:00~18:00, 무료 상담과 통화료는 별개
          </li>
          <li>
            <a href="tel:15880075">1588-0075</a> 근로복지공단 · 대지급금 청구 문의,{' '}
            <a
              href="https://www.work24.go.kr/cm/c/d/0110/retrieveRlogCtpc.do"
              target="_blank"
              rel="noreferrer"
            >
              고용24 연락처 안내
            </a>{' '}
            기준 유료
          </li>
        </ul>
        <h3>확인한 기준</h3>
        <p>
          기관 안내 확인일은 {checked}입니다. 무료 상담·대리·소송비 지원은 각각 다른 제도입니다.
          현재 조건과 기한은 공식 기관에서 확인하세요. 이 사이트는 법률 판단이나 대리, 신고 접수를
          하지 않습니다.
        </p>
        <p>
          노동포털 상단과 하단에 청소년 지원 나이가 다르게 적혀 있어요. 실제 센터의 소개에 나온 만
          15~34세를 따랐습니다. 도산 조력지원은 폐업만으로 지원을 확정할 수 없어 관할 노동관서
          확인으로 안내합니다.
        </p>
        <p>
          통화할 시각은 기기의 현재 시각을 한국 시각으로 바꾸고, 주말과{' '}
          <a href={scope} target="_blank" rel="noreferrer">
            한국천문연구원 2027년 월력요항의 공휴일
          </a>
          , 점심시간을 제외합니다. 준비에 최소 10분, 통화에 10분을 잡습니다. 근로복지공단의 경우
          10~17시 중 개인 메모 시각만 제안합니다. 임시 휴무, 실제 연결과 상담 예약은 확인하지
          않습니다. 확인한 연도 밖은 제안하지 않습니다.
        </p>
        {sourceGroups.map((group) => (
          <div key={group.title}>
            <h3>{group.title}</h3>
            <ul>
              {group.items.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noreferrer">
                    {name} ↗
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <div id="how">
        <LiveMeasures seed={data} />
      </div>
      <section id="safety">
        <h2>이 화면에 남는 것</h2>
        <p>
          입력할 이름, 연락처, 회사명, 문서 첨부란이 없습니다. 상황과 기간, 준비물 체크, 통화 뒤 할
          일과 답변 선택은 이 페이지의 메모리에서 처리합니다. 별도의 분석 도구와 광고 쿠키를
          사용하지 않습니다. 선택을 지우려면 준비표의 처음으로 돌아가기 버튼을 누르세요.
        </p>
        <p>
          직접 연 페이지 주소, 접속 시각, IP 등 기본 접속 정보는 서비스 제공을 위해 호스팅 업체에서
          처리될 수 있습니다. 새 주간 자료는 모든 방문자에게 같은 주소로 요청합니다. 외부 사이트를
          열면 해당 기관의 정책이 적용됩니다.
        </p>
        <p>
          대본을 복사하면 기기 클립보드에 남을 수 있고, 내려받은 그림에는 선택한 상황, 통화 뒤 할
          일과 준비물 체크가 들어갑니다. 그림을 다른 사람과 공유하기 전에 확인하세요. 달력 파일은
          ‘전화할 일’과 시각만 담으며 캘린더에서 열어 직접 추가해야 합니다.
        </p>
      </section>
      <section>
        <h2>만든 자료</h2>
        <p>
          화면과 통화 문구는 이 서비스를 위해 만들었습니다. 공개 글꼴{' '}
          <a href="https://github.com/hyper-type/hahmlet" target="_blank" rel="noreferrer">
            Hahmlet
          </a>
          과{' '}
          <a href="https://github.com/orioncactus/pretendard" target="_blank" rel="noreferrer">
            Pretendard
          </a>
          를 줄여 사용했습니다. <a href="/fonts/Hahmlet-OFL.txt">Hahmlet 라이선스</a> ·{' '}
          <a href="/fonts/Pretendard-OFL.txt">Pretendard 라이선스</a>
        </p>
        <p>
          기획과 구현·검증에 생성형 AI를 활용했습니다. 기관 관련 정보는{' '}
          <a href={links.labor} target="_blank" rel="noreferrer">
            고용노동부 등 공식 안내
          </a>
          에 근거했습니다.
        </p>
      </section>
      <a className="inlineRoute" href="/">
        월급봉투로 돌아가기 →
      </a>
    </main>
  )
}
