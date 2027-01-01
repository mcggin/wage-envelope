# 빈 월급봉투

**월급을 못 받은 날, 첫 전화를 걸 때 읽을 세 문장을 준비합니다.**

[봉투 뜯기](https://wage-envelope.vercel.app/) · [1분 시연](https://wage-envelope.vercel.app/demo) · [자료와 근거](https://wage-envelope.vercel.app/about) · [신고 전 준비표 바로 열기](https://wage-envelope.vercel.app/guide/start)

| 봉투를 엽니다 | 내 상황을 고릅니다 | 한 문장씩 읽습니다 |
| --- | --- | --- |
| ![월급봉투 절취선과 1350 표기가 나온 답변 수](docs/screens/envelope.jpg) | ![퇴직함과 두 달을 선택한 첫 통화 준비표](docs/screens/select.jpg) | ![실제 전화가 걸리지 않는 읽기 연습](docs/screens/read.jpg) |

> “안녕하세요. 퇴직했는데 두 달 치 임금을 받지 못했습니다. 일한 곳을 담당하는 노동관서와 임금체불 진정에 필요한 자료를 알려 주시겠어요?”

퇴직 후 두 달 치 급여가 들어오지 않은 상황을 예로 들었습니다. 이름이나 회사를 입력할 필요가 없습니다. 봉투의 절취선을 밀거나 누르면 됩니다. 급한 경우 첫 화면 아래의 전화와 노동포털 링크를 바로 쓸 수 있습니다.

## 로컬에서 바로 실행

Node.js 22 이상을 권장합니다. 설치 후 API 키 없이도 저장한 요약으로 모든 준비 기능을 사용할 수 있습니다.

```sh
npm ci
npm run dev
```

[http://localhost:3000](http://localhost:3000)을 엽니다. 배포용으로는 `npm run build` 후 `npm start`를 실행합니다. 별도 DB는 필요 없습니다.

## ‘진정’이라는 말 다음에 필요한 것

변호사와 노무법인 추천을 묻는 두 질문의 한국어 전국 답변 **12건 모두**에서 ‘진정’이라는 글자가 나왔습니다. 고용노동부 전화번호 **1350은 4건**에서 찾았습니다. ‘대지급금’이나 ‘체당금’이 나온 **6건 중 근로복지공단 번호 1588-0075도 나온 것은 0건**이었습니다.

출처: GenRank.com · 2026.12.27 시작 주 · [변호사 질문](https://www.genrank.com/ko-kr/q/legal-labor-best-unpaid-wages) · [노무법인 질문](https://www.genrank.com/ko-kr/q/unpaid-wages-labor-law-firms) · [당시 집계](data/week.json)

같은 서비스가 두 질문에 각각 답할 수 있습니다. 해당 답변 본문에 특정 표현이 있는지를 한 번씩 셌습니다. 다른 표현이나 링크로 설명했을 수 있습니다. 이 집계로 모델의 능력, 정답률이나 모든 임금체불 답변의 경향을 추론할 수 없습니다.

## 세 문장으로 바뀌는 과정

1. **상황을 말합니다.** 신고 전, 진정 접수 후, 확인서 받음, 소송 비용, 청년 지원, 폐업·도산 중 하나를 고릅니다. 재직 여부와 밀린 기간은 건너뛸 수 있습니다.
2. **기관에 물어봅니다.** 상황에 따라 공식 상담 창구와 문의할 내용, 곁에 둘 자료가 달라집니다. 전화료와 시간도 함께 확인하세요.
3. **한마디를 더합니다.** 해당 창구와 연결된 표현 세 가지 중 답변에 가장 적게 나온 표현을 통화 질문으로 바꿉니다. 특정 답변을 고르면 그 답변에서 찾지 못한 표현부터 살핍니다. 기관과 지원 기준은 공식 자료로 정합니다.

예를 들어 위 측정 주의 ‘신고 전’에서 변호사 추천을 고르면 **담당 부서와 연락처**를, 노무법인 추천으로 바꾸면 **소송용과 대지급금용 확인서의 차이**를 더 묻습니다. 연락처와 첫 질문은 그대로입니다. 동률일 때는 각 상황에 미리 정해 둔 순서를 적용하고, 근로자 여부가 불확실하다고 선택하면 그 확인을 먼저 묻습니다.

한 문장씩 읽어 보고, 자료를 체크해 준비표를 PNG로 받거나 통화 대본을 복사할 수 있습니다. 전화를 나중에 걸려면 휴일과 점심시간을 피한 10분을 ‘전화할 일’로 저장할 수 있습니다. 파일을 직접 캘린더에 추가해야 합니다. 실제 예약과 신고는 각각 공식 기관에서 진행하세요.

통화 뒤에는 ‘다시 전화하기’ 등 다음에 할 일을 골라 한 장에 남길 수 있습니다. 실제로 진정을 접수하거나 확인서를 받았다면 이미 고른 재직 상황과 기간을 유지하면서 다음 준비표를 펼칠 수 있습니다.

[휴대폰에서 보는 자료 체크와 저장](docs/screens/checklist.jpg) · [데스크톱에서 보는 확인서와 통화 일정](docs/screens/desktop.jpg)

## 개발 및 검증

### 주간 데이터 연결

[GenRank.com API v2](https://www.genrank.com/data/api)에서 키를 발급받아 `.env.example`을 복사한 `.env.local`에 `GENRANK_API_KEY`를 지정합니다. 배포 시 서버의 환경 변수에만 등록하세요. 공개용 접두사가 붙은 변수로 바꾸지 마세요.

기본 주소는 `https://www.genrank.com/api/v2`입니다. 서버에서 Bearer 인증으로 다음 두 경로를 읽습니다.

```text
GET /questions/legal-labor-best-unpaid-wages/results?language=ko
GET /questions/unpaid-wages-labor-law-firms/results?language=ko
```

- [수집과 판독](lib/extract.ts)에서 질문·카테고리·언어·전국 범위·측정 주를 확인합니다. 정상 응답의 본문에서 URL과 숫자 인용 표식을 제외한 뒤 11종의 표기를 탐지합니다. 서로 다른 주 자료를 합치지 않습니다.
- [공개 요약](data/week.json)은 측정 주, 서비스별 탐지 항목, 제외 건수만 담습니다. 원문과 인증 정보는 브라우저로 보내지 않습니다.
- [캐시](lib/week.ts)는 한국 시각 일요일을 주간 키로 사용합니다. 페이지와 요약은 6시간 단위로 재검증하며 새 주가 시작되면 열린 창에서도 동일한 공개 경로 `/api/week`에서 갱신을 확인합니다. 실제 반영은 원천 측정과 요청 시점에 따라 늦어질 수 있습니다.
- 빈 응답, API 장애, 시간 초과, 주 불일치 때는 사유와 사용 중인 측정 주를 표시하고 저장한 자료로 계속 동작합니다.
- 저장소의 요약을 직접 갱신하려면 환경 변수가 설정된 셸에서 `npm run data:refresh`를 실행합니다. 파일에만 키가 있다면 `node --env-file=.env.local --import tsx scripts/refresh.ts`를 사용합니다. 두 질문의 검증이 모두 끝난 뒤 한 번에 교체합니다.

### 검사 실행

```sh
npm run check
npx playwright-core install chromium
npm start
```

다른 터미널에서 `npm run check:browser`를 실행합니다. 다른 포트에서는 `BASE_URL=http://127.0.0.1:3100 npm run check:browser`처럼 지정합니다. 실제 전화나 기관 접수는 실행하지 않습니다.

- [집계 검사](tests/measurement.test.ts) · 원문 제외, 숫자 오탐, 상태별 처리, 주 전환
- [준비표 검사](tests/guide.test.ts) · 상황과 두 질문 조합 192개, 개별 응답 선택, 날짜와 달력 파일 검증
- [브라우저 검사](scripts/browser.ts) · 초기 HTML, 페이지별 공유 정보, 키보드·드래그·터치, 12개 화면 폭, 복사 실패, 이미지·일정 다운로드, 재생과 자막, 지연·장애·주 변경

## 개인정보와 한계

선택과 체크는 브라우저 메모리에서만 처리합니다. 마이크, 계정, 광고 쿠키, 별도 이용 분석을 사용하지 않습니다. 호스팅 과정에서 접속한 페이지 주소와 IP 등 기본 접속 정보가 처리될 수 있습니다. 복사한 대본과 저장한 이미지는 기기에 남습니다. 달력 파일에는 상담 내용, 기관명, 전화번호를 넣지 않습니다.

기관 안내 확인일은 2027.01.01입니다. 휴일 계산은 [한국천문연구원 월력요항](https://astro.kasi.re.kr/kor/life/post/calendarData?year=2027)을 반영한 2027년만 지원합니다. 임시 휴무나 빈 상담 자리는 확인하지 않습니다. 공식 상담 및 신청 준비용 민간 도구이며, 개별 법률 판단이나 지원 자격 판정, 대리 및 신고 접수를 수행하지 않습니다.

## 출처와 제작

- [고용노동부 노동포털](https://labor.moel.go.kr/minwonSysInfo/wagesolway.do), [진정서 신청](https://labor.moel.go.kr/minwonApply/minwonFormat.do?searchVal=SN001), [대한법률구조공단](https://www.klac.or.kr/legalstruct/telephoneConsultation.do), [청소년·청년근로권익센터](https://www.youthlabor.co.kr/company/aboutus), [근로복지공단](https://total.comwel.or.kr/), [국가법령정보센터](https://www.law.go.kr/법령/임금채권보장법시행령/제9조)의 공개 안내를 읽고 상담 준비 문구로 정리했습니다. [근거 링크 모음](lib/sources.ts)
- Next.js, React, TypeScript로 구현했습니다. 봉투, 가위, 도장, 클립은 HTML·CSS와 직접 구성한 SVG입니다. [Hahmlet](public/fonts/Hahmlet-OFL.txt)과 [Pretendard](public/fonts/Pretendard-OFL.txt)의 일부 글자를 추려 이름을 변경한 글꼴을 SIL OFL 1.1에 따라 포함합니다.
- 초기 봉투 시안에 Antigravity, 기획·코드·자료 확인·테스트·편집에 OpenAI Codex를 활용했습니다. [시연 영상](https://wage-envelope.vercel.app/demo)에는 앱의 실제 조작 화면과 OpenAI Sound로 만든 배경음 및 종이 효과음을 썼습니다. [시연 대본](docs/demo.md) · [한국어 자막](public/demo.vtt)
