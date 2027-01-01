export const checked = '2027.01.01'
export const links = {
  labor: 'https://labor.moel.go.kr/minwonSysInfo/wagesolway.do',
  complaint: 'https://labor.moel.go.kr/minwonApply/minwonFormat.do?searchVal=SN001',
  laborHome: 'https://labor.moel.go.kr/',
  ministry: 'https://www.moel.go.kr/',
  work: 'https://total.comwel.or.kr/',
  phone: 'https://www.klac.or.kr/legalstruct/telephoneConsultation.do',
  visit: 'https://www.klac.or.kr/legalstruct/visitingConsultation.do',
  youth: 'https://www.youthlabor.co.kr/customer/info',
  youthAbout: 'https://www.youthlabor.co.kr/company/aboutus',
  evidence: 'https://1350.moel.go.kr/rtmview.do?id=1000000132',
  wageLaw: 'https://www.law.go.kr/법령/근로기준법/제43조',
  exitLaw: 'https://www.law.go.kr/법령/근로기준법/제36조',
  securityLaw: 'https://www.law.go.kr/법령/임금채권보장법',
  time: 'https://www.law.go.kr/법령/임금채권보장법시행령/제9조',
  api: 'https://www.genrank.com/data/api',
} as const
export const sourceGroups = [
  {
    title: '임금체불과 신고',
    items: [
      ['노동포털 · 체불임금 해결 방법', links.labor],
      ['고용노동부 · 진정서 접수 안내', links.complaint],
      ['고용노동부 · 입증 자료 예시', links.evidence],
      ['근로기준법 제43조 · 임금 지급', links.wageLaw],
      ['제36조 · 금품 청산', links.exitLaw],
    ],
  },
  {
    title: '상담과 법률구조',
    items: [
      ['고용노동부 · 1350 이용 안내', links.ministry],
      ['대한법률구조공단 · 132 상담시간', links.phone],
      ['대한법률구조공단 · 방문 상담', links.visit],
      ['청소년·청년근로권익센터 · 대상 연령', links.youthAbout],
      ['센터 상담과 권리구제 절차', links.youth],
    ],
  },
  {
    title: '확인서와 대지급금',
    items: [
      ['노동포털 · 확인서와 조력지원', links.labor],
      ['근로복지공단 · 고용·산재보험 토탈서비스', links.work],
      ['임금채권보장법', links.securityLaw],
      ['시행령 제9조 · 대지급금 청구', links.time],
    ],
  },
]
