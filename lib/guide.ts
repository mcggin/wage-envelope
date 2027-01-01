import type { Answer, Mark } from './model'
import { firstGap, hits } from './model'
import { links } from './sources'

export const topics = {
  start: '신고 전',
  filed: '진정 접수 후',
  paper: '확인서 받음',
  legal: '소송 비용',
  youth: '청년 지원',
  closed: '폐업·도산',
} as const
export type Topic = keyof typeof topics
export const topicIds = Object.keys(topics) as Topic[]
export const jobs = {
  unset: '건너뛰기',
  working: '재직 중',
  left: '퇴직함',
  unknown: '근로자인지 불확실',
} as const
export const periods = { none: '건너뛰기', one: '한 달', two: '두 달', long: '세 달 이상' } as const
export type Job = keyof typeof jobs
export type Period = keyof typeof periods
export type Choice = { topic: Topic; job: Job; period: Period }
export const initial: Choice = { topic: 'start', job: 'unset', period: 'none' }

const agencies = {
  labor: {
    name: '고용노동부 고객상담센터',
    short: '고용노동부',
    phone: '1350',
    hours: '평일 09:00–18:00',
    fee: '유료 전화',
    site: links.ministry,
  },
  aid: {
    name: '대한법률구조공단',
    short: '대한법률구조공단',
    phone: '132',
    hours: '평일 09:00–11:50, 13:00–17:50',
    fee: '통화료 본인 부담',
    site: links.phone,
  },
  welfare: {
    name: '근로복지공단',
    short: '근로복지공단',
    phone: '1588-0075',
    hours: '대지급금 청구 문의',
    fee: '유료 전화',
    site: links.labor,
  },
  young: {
    name: '청소년·청년근로권익센터',
    short: '청소년·청년근로권익센터',
    phone: '1644-3119',
    hours: '평일 09:00–12:00, 13:00–18:00',
    fee: '무료 상담 · 통화료 별도 확인',
    site: links.youth,
  },
} as const
type Contact = keyof typeof agencies
type TopicDetail = {
  via: Contact
  marks: [Mark, ...Mark[]]
  ask: string
  steps: string[]
  material: string[]
  note: string
  evidence: string
  action: [string, string]
}
export const routes: Record<Topic, TopicDetail> = {
  start: {
    via: 'labor',
    marks: ['laborPhone', 'certificate', 'payment'],
    ask: '일한 곳을 담당하는 노동관서와 임금체불 진정에 필요한 자료를 알려 주시겠어요?',
    steps: [
      '일한 곳의 주소와 약속한 급여일을 적어 두세요.',
      '노동포털에서 진정서를 내거나 일한 곳 관할 노동관서에 방문할 수 있어요.',
      '접수한 후에는 담당 감독관의 조사 안내를 확인하세요.',
    ],
    material: [
      '약속한 급여일과 받지 못한 금액',
      '근로계약서나 임금명세서',
      '입금 내역과 내 근무 기록',
    ],
    note: '진정은 밀린 임금을 지급하도록 요구하는 절차예요. 전화 상담만으로 진정서가 접수되지는 않아요.',
    evidence: links.labor,
    action: ['노동포털 진정서 열기', links.complaint],
  },
  filed: {
    via: 'labor',
    marks: ['certificate', 'laborPhone', 'payment'],
    ask: '진정을 이미 넣었습니다. 담당 감독관에게 어떻게 연락하고, 체불 확인서는 언제 신청하나요?',
    steps: [
      '접수한 진정의 사건번호와 관할 기관을 확인하세요.',
      '담당 감독관에게 조사 일정과 보완할 자료를 물어보세요.',
      '간이대지급금 청구용인지 소송용인지 구분해 확인서 발급을 문의하세요.',
    ],
    material: [
      '진정 접수일과 사건번호',
      '담당 감독관과 연락할 곳',
      '새로 받은 금액과 아직 못 받은 금액',
    ],
    note: '관할 노동관서가 체불 사실과 금액 등을 조사해요. 진정을 접수했다고 확인서가 바로 발급되는 것은 아니에요.',
    evidence: links.labor,
    action: ['노동포털에서 민원 조회', links.laborHome],
  },
  paper: {
    via: 'welfare',
    marks: ['agencyPhone', 'payment', 'certificate'],
    ask: '체불 임금등·사업주 확인서를 받았습니다. 제 확인서 용도로 간이대지급금을 청구할 수 있는지, 기한과 서류를 확인하고 싶습니다.',
    steps: [
      '확인서가 간이대지급금 청구용인지 확인하세요.',
      '처음 발급된 날짜를 보고 근로복지공단에 청구 기한과 요건을 물어보세요.',
      '확인서와 필요한 자료를 갖춰 근로복지공단에 청구해요. 공단의 요건 확인 후 지급 여부가 정해져요.',
    ],
    material: [
      '체불 임금등·사업주 확인서와 발급 용도',
      '확인서 최초 발급일과 진정 접수일',
      '퇴직일 또는 마지막 체불 발생일',
    ],
    note: '확인서 경로는 최초 발급일부터 6개월 이내 청구하는 기준이 있어요. 재발급일과 구분하세요. 확정판결 경로와 요건이 달라요. 기한이 임박했다면 바로 공단에 문의하세요.',
    evidence: links.time,
    action: ['고용·산재보험 토탈서비스', links.work],
  },
  legal: {
    via: 'aid',
    marks: ['threshold', 'legalPhone', 'legal'],
    ask: '체불 임금 관련 무료 소송대리 지원 기준과 구조 신청에 필요한 서류를 알려 주시겠어요?',
    steps: [
      '체불 당시 최종 3개월분의 월평균 임금을 확인하세요.',
      '소송을 위한 체불 임금등·사업주 확인서 등 준비물을 공단에 문의하세요.',
      '공단에 신청하면 사실조사와 구조 결정을 거쳐요. 복잡한 사안은 방문 상담을 예약하세요.',
    ],
    material: [
      '체불 당시 마지막 3개월 급여 자료',
      '소송용 체불 임금등·사업주 확인서',
      '주민등록등본 등 추가 서류 문의',
    ],
    note: '노동포털의 체불 피해 근로자 무료 법률구조 사업은 체불 당시 최종 3개월분 월평균 임금 400만 원 미만이 기준 중 하나예요. 패소 시 상대방 소송비용은 지원되지 않아요. 다른 지원 가능성은 공단에 문의하세요.',
    evidence: links.labor,
    action: ['공단 방문 상담 안내', links.visit],
  },
  youth: {
    via: 'young',
    marks: ['youthPhone', 'youth', 'laborPhone'],
    ask: '청소년·청년 대상 무료 노동 상담과 진정 사건 대리를 신청할 수 있는지, 준비할 자료가 무엇인지 궁금합니다.',
    steps: [
      '센터의 상담 대상인 만 15~34세에 해당하는지 확인하세요.',
      '센터에 전화하거나 온라인 상담을 신청할 수 있어요.',
      '진정 사건 대리가 필요한 경우 담당자에게 절차와 지원 가능 여부를 물어보세요.',
    ],
    material: [
      '일한 날짜와 시급 또는 약속한 월급',
      '급여 입금 내역과 근무표',
      '근로조건을 확인할 수 있는 대화',
    ],
    note: '센터는 만 15~34세 청소년·청년에게 무료 노동 상담과 권리구제를 안내해요. 대리는 상담 결과에 따라 달라져요. 연령이 다르거나 불확실하다면 고용노동부 1350에도 문의할 수 있어요.',
    evidence: links.youthAbout,
    action: ['센터 상담 신청 안내', links.youth],
  },
  closed: {
    via: 'labor',
    marks: ['help', 'laborPhone', 'payment'],
    ask: '회사가 문을 닫았거나 도산 절차 중입니다. 임금체불 진정과 대지급금 조력지원은 어디에 어떤 자료로 문의하면 될까요?',
    steps: [
      '사업장 소재지와 퇴직 여부, 사업이 멈춘 시기를 정리하세요.',
      '관할 노동관서에 도산 등 사실인정과 대지급금 절차를 문의하세요.',
      '퇴직했다면 공인노무사 등의 조력지원 대상인지도 확인해 보세요.',
    ],
    material: [
      '근무지 주소와 근무 기간',
      '폐업 공지 등 이미 갖고 있는 자료',
      '밀린 임금 내역과 퇴직 관련 기록',
    ],
    note: '노동포털은 30인 미만 사업장에서 도산 등으로 임금을 못 받고 퇴직한 근로자에게 대지급금 조력지원을 안내해요. 폐업과 도산 인정은 구별되며 대상 여부는 관할 노동관서에서 확인해요.',
    evidence: links.labor,
    action: ['노동포털 도산 지원 안내', links.labor],
  },
}
export const more: Record<Mark, string> = {
  petition: '임금체불 진정은 어디에 접수하나요?',
  laborPhone: '관할 노동관서의 담당 부서와 연락처도 받을 수 있을까요?',
  legal: '법률구조공단에 구조 신청하려면 어디를 방문해야 하나요?',
  legalPhone: '방문 상담이 필요하다면 어떤 서류를 가져가야 하나요?',
  threshold: '무료 소송대리의 월평균 임금은 어느 기간을 기준으로 계산하나요?',
  payment: '간이대지급금도 알아보려면 어떤 요건과 기한을 확인해야 하나요?',
  agencyPhone: '청구서를 어느 지사에 어떤 방법으로 내면 되나요?',
  certificate: '소송용과 대지급금용 확인서는 어떻게 다른가요?',
  youth: '제 나이에 이용할 수 있는 권리구제 절차가 있나요?',
  youthPhone: '방문하지 않고도 상담을 계속할 방법이 있나요?',
  help: '도산 등 사실인정에 노무사의 조력을 받을 방법이 있나요?',
}
export function buildGuide(c: Choice, rows: Answer[], service?: string) {
  const steps = routes[c.topic]
  const contact = agencies[steps.via]
  const intro =
    c.job === 'working'
      ? '현재 재직 중인데 '
      : c.job === 'left'
        ? '퇴직했는데 '
        : c.job === 'unknown'
          ? '제 근로자 해당 여부가 불확실하고 '
          : ''
  const period = c.period === 'none' ? '' : periods[c.period] + (c.period === 'long' ? ' ' : ' 치 ')
  const hello = '안녕하세요. ' + intro + period + '임금을 받지 못했습니다.'
  const line = hello + ' ' + steps.ask
  const selected = service ? rows.find((r) => r.service === service) : undefined
  // Prioritize expressions absent from the selected answer. Never let the model choose an agency.
  const missing = selected ? steps.marks.filter((m) => !selected.found.includes(m)) : steps.marks
  const candidates = missing.length ? missing : steps.marks
  const gap = firstGap(rows, [candidates[0], ...candidates.slice(1)])
  const full = selected ? selected.found.includes(gap) : hits(rows, gap) === rows.length
  const extra =
    c.job === 'unknown' ? '제가 근로자에 해당하는지 어디서 확인할 수 있을까요?' : more[gap]
  return {
    ...steps,
    contact,
    hello,
    line,
    extra,
    override: c.job === 'unknown',
    gap,
    hits: hits(rows, gap),
    count: rows.length,
    selected: selected?.service,
    full,
  }
}
export function jobNote(c: Choice) {
  if (c.job === 'unknown')
    return '계약서 이름만으로 근로자 여부를 정할 수 없어요. 일한 방식과 보수를 정한 내용을 정리해 1350에 먼저 문의하세요.'
  if (c.topic === 'paper' || c.topic === 'filed') {
    if (c.job === 'working')
      return '재직자는 시간급 기준과 마지막 체불 발생일, 사업 가동 기간 등도 확인해요. 진정·소송 제기 시점과 함께 공단에 물어보세요.'
    if (c.job === 'left')
      return '퇴직자의 간이대지급금은 퇴직일 다음 날부터 진정 등은 1년 이내, 소송 등은 2년 이내 제기했는지 등을 봐요. 임금청구 자체의 기한과 구분하세요.'
  }
  if (c.topic === 'start' && c.job === 'left')
    return '퇴직 시 원칙적으로 14일 이내에 금품을 청산해야 하며 특별한 사정이 있으면 당사자 합의로 연장할 수 있어요. 이미 밀린 임금은 별도로 상담하세요.'
  if (c.topic === 'start' && c.job === 'working')
    return '일하는 중에도 지난 급여일에 받지 못한 임금을 두고 상담할 수 있어요.'
  return ''
}
export type Guide = ReturnType<typeof buildGuide>

// Change the follow-up, never the public contact. Count keywords in the SAME answer.
export function pairedEvidence(rows: Answer[], topic: Topic, gap: Mark) {
  const anchor: Mark =
    topic === 'legal' ? 'legal' : topic === 'paper' || topic === 'closed' ? 'payment' : 'petition'
  const base = anchor === gap ? 'petition' : anchor
  const tagged = rows.filter((r) => r.found.includes(base))
  return { base, count: tagged.length, together: hits(tagged, gap) }
}
