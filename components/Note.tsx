'use client'
import { useState, useRef } from 'react'
import { Credit, Ledger, type FocusProps } from './WeekNotes'
import { marks, questions, type Week, type QuestionId } from '../lib/model'
import {
  topics,
  topicIds,
  buildGuide,
  pairedEvidence,
  jobs,
  periods,
  jobNote,
  initial,
  type Choice,
  type Topic,
} from '../lib/guide'
import { links } from '../lib/sources'
import { TimeSlip } from './TimeSlip'
import { Practice } from './Practice'
import { Phone, Arrow, Clip } from './Art'
import { AfterCall, plans, type Plan } from './AfterCall'

type Props = {
  q: QuestionId
  week: Week
  first: Topic
  back: () => void
  switchQ: () => void
} & FocusProps
export default function Note({ q, week, first, back, switchQ, service, focus }: Props) {
  const [choice, set] = useState<Choice>({ ...initial, topic: first })
  const [checks, check] = useState<string[]>([])
  const [plan, choosePlan] = useState<Plan>()
  const sheet = useRef<HTMLElement>(null)
  const [feedback, write] = useState('')
  const [saving, busy] = useState(false)
  const [link, offer] = useState('')
  const [copyAlt, manual] = useState(false)
  const saveDialog = useRef<HTMLDialogElement>(null)
  const guide = buildGuide(choice, week.data.questions[q].rows, service)
  const pair = pairedEvidence(week.data.questions[q].rows, choice.topic, guide.gap)
  const tel = 'tel:' + guide.contact.phone.replaceAll('-', '')
  const { contact } = guide
  const ynote = jobNote(choice)
  const clean = () => {
    write('')
    offer('')
    manual(false)
  }
  function update(c: Partial<Choice>) {
    clean()
    if (c.topic && c.topic !== choice.topic) choosePlan(undefined)
    set({ ...choice, ...c })
  }
  function show(where: 'time' | 'list' | 'sheet' | 'extra') {
    requestAnimationFrame(() => {
      const el = sheet.current
      if (!el) return
      const time = el.querySelector('details.when')
      if (where === 'time' && time instanceof HTMLDetailsElement) time.open = true
      const selector =
        where === 'time' && time
          ? '.when summary'
          : where === 'list'
            ? '.checklist input'
            : where === 'extra'
              ? '.rehearse'
              : '.contact'
      const target = el.querySelector<HTMLElement>(selector)
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: where === 'sheet' ? 'start' : 'center', behavior: 'instant' })
    })
  }
  const transcript = guide.line + '\n' + guide.extra
  async function copy() {
    try {
      await navigator.clipboard.writeText(transcript)
      write('첫마디와 추가 질문을 복사했어요.')
      manual(false)
    } catch {
      write('아래 글을 길게 눌러 복사할 수 있어요.')
      manual(true)
    }
  }
  async function save() {
    if (saving) return
    write('')
    busy(true)
    try {
      const { drawNote } = await import('../lib/draw')
      const data = await drawNote(
        guide,
        checks,
        q,
        week.data.week,
        topics[choice.topic],
        plan ? plans[plan] : undefined,
      )
      offer(data)
      saveDialog.current?.showModal()
    } catch {
      write('그림을 만들지 못했어요. 브라우저의 인쇄나 화면 저장을 이용해 주세요.')
    } finally {
      busy(false)
    }
  }
  return (
    <div className="unfolded">
      <div className="controls">
        <button type="button" className="goback" onClick={back}>
          <Arrow bend /> 봉투로 돌아가기
        </button>
        <h1>첫 통화 준비표</h1>
        <p>해당하는 상황을 누르면 오른쪽 준비표가 바뀝니다.</p>
        <fieldset className="topics">
          <legend>지금 어떤 도움이 필요하세요?</legend>
          <div className="topicList">
            {topicIds.map((id, i) => (
              <button
                type="button"
                key={id}
                aria-pressed={id === choice.topic}
                onClick={() => update({ topic: id })}
              >
                <small>0{i + 1}</small>
                {topics[id]}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="tune">
          <label>
            일하는 상황
            <select
              value={choice.job}
              onChange={(e) => update({ job: e.target.value as Choice['job'] })}
            >
              {Object.entries(jobs).map(([id, text]) => (
                <option value={id} key={id}>
                  {text}
                </option>
              ))}
            </select>
          </label>
          <label>
            밀린 기간
            <select
              value={choice.period}
              onChange={(e) => update({ period: e.target.value as Choice['period'] })}
            >
              {Object.entries(periods).map(([id, text]) => (
                <option value={id} key={id}>
                  {text}
                </option>
              ))}
            </select>
          </label>
        </div>
        <small className="privacy">선택은 이 화면에만 남아요. 이름과 회사명은 받지 않아요.</small>
      </div>

      <section className="sheet" ref={sheet} aria-label="내 통화 메모">
        <Clip />
        <div className="stubTop">
          <span>개인용 상담 메모</span>
          <b>{topics[choice.topic]}</b>
        </div>
        <div className="sheetbody">
          <div className="phoneLine" aria-live="polite" aria-atomic="true">
            <a href={contact.site} rel="noreferrer" target="_blank" className="contact">
              {contact.name} ↗
            </a>
            <div className="dial">
              <strong>{contact.phone}</strong>
              <a
                href={tel}
                aria-label={contact.name + ' ' + contact.phone + ' 전화 걸기'}
                className="call"
              >
                <Phone /> 전화
              </a>
            </div>
            <span className="hours">
              {contact.hours} · {contact.fee}
            </span>
          </div>
          <TimeSlip key={contact.phone} phone={contact.phone} />
          <Practice guide={guide} tel={tel} />
          <div className="sheetButtons">
            <button type="button" onClick={copy}>
              대본 복사
            </button>
            <button type="button" disabled={saving} onClick={save}>
              {saving ? '그리는 중…' : '한 장 저장'}
            </button>
          </div>
          <div role="status" className="feedback">
            {feedback}
          </div>
          {copyAlt && (
            <textarea
              aria-label="복사할 대본"
              readOnly
              value={transcript}
              onFocus={(e) => e.currentTarget.select()}
            />
          )}
          <div className="checkHeading">
            <b>곁에 둘 자료</b>
            <span>
              {guide.material.filter((x) => checks.includes(x)).length} / {guide.material.length}
            </span>
          </div>
          <div className="checklist">
            {guide.material.map((label) => (
              <label key={label}>
                <input
                  type="checkbox"
                  checked={checks.includes(label)}
                  onChange={(e) => {
                    clean()
                    check(e.target.checked ? [...checks, label] : checks.filter((i) => i !== label))
                  }}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
          <p className="hint">
            상담에 도움이 될 예시예요. 모두 있어야 전화를 걸 수 있는 건 아니에요.
          </p>
          <a className="route" href={guide.action[1]} rel="noreferrer" target="_blank">
            {guide.action[0]} <span>↗</span>
          </a>
          {choice.topic !== 'start' && (
            <a className="other" href={links.complaint} target="_blank" rel="noreferrer">
              임금체불 진정서 보기 ↗
            </a>
          )}
          <AfterCall
            key={choice.topic}
            topic={choice.topic}
            plan={plan}
            action={guide.action}
            choose={(p) => {
              clean()
              choosePlan(p)
            }}
            save={save}
            busy={saving}
            change={(topic) => {
              update({ topic })
              show('sheet')
            }}
            show={show}
          />
        </div>
      </section>

      <div className="lower">
        <section className="oneMore">
          <div className="badgeText">왜 이 한마디를 더하나요?</div>
          <p className="extra" aria-live="polite">
            {choice.job === 'unknown'
              ? '먼저 근로자에 해당하는지 확인해요.'
              : guide.selected
                ? guide.full
                  ? '선택한 답변에 나온 내용을 더 물어봐요.'
                  : guide.selected + ' 답변에서 ‘' + marks[guide.gap] + '’ 표기를 찾지 못했어요.'
                : pair.count > 0
                  ? '‘' +
                    marks[pair.base] +
                    '’ 표기 ' +
                    pair.count +
                    '건 중 ‘' +
                    marks[guide.gap] +
                    '’도 나온 건 ' +
                    pair.together +
                    '건이에요.'
                  : '답변 ' +
                    guide.count +
                    '건 중 ‘' +
                    marks[guide.gap] +
                    '’ 표기는 ' +
                    guide.hits +
                    '건이에요.'}
          </p>
          <p className="findingNote">
            {questions[q].short} 추천 답변 {guide.count}건을 살폈어요.{' '}
            {choice.job === 'unknown'
              ? '계약서만으로 판단하기 어려워 일한 방식부터 물어보도록 했어요.'
              : guide.full
                ? '이미 나온 표현에서 구체적인 질문을 골랐어요.'
                : guide.selected
                  ? '선택한 답변에 없는 표현부터 대본에 보충해요.'
                  : '상담과 관련된 표현 중 적게 나온 것을 대본의 마지막 질문으로 바꿨어요.'}{' '}
            다른 표현으로 안내했을 수 있어요.
          </p>
          <Credit week={week} id={q} />
          <Ledger
            week={week}
            id={q}
            metric={guide.gap}
            service={service}
            focus={(s) => {
              clean()
              focus(s)
            }}
          />
          <button
            className="switchQ"
            onClick={() => {
              clean()
              switchQ()
              show('extra')
            }}
          >
            {questions[q === 'lawyer' ? 'labor' : 'lawyer'].short} 추천 질문으로 바꾸기 <Arrow />
          </button>
        </section>
        <section className="walk">
          <h2>이후에는 이렇게 하세요</h2>
          <ol>
            {guide.steps.map((s, i) => (
              <li key={s}>
                <span>{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
          <div className="caution">
            <p>{guide.note}</p>
            {ynote && <p>{ynote}</p>}
            <div>
              <a href={guide.evidence} target="_blank" rel="noreferrer">
                공식 근거 ↗
              </a>
              {guide.evidence !== links.labor && (
                <>
                  {' '}
                  ·{' '}
                  <a href={links.labor} target="_blank" rel="noreferrer">
                    노동포털 안내 ↗
                  </a>
                </>
              )}
              {choice.topic === 'start' && choice.job === 'left' && (
                <>
                  {' '}
                  ·{' '}
                  <a href={links.exitLaw} target="_blank" rel="noreferrer">
                    근로기준법 제36조 ↗
                  </a>
                </>
              )}
            </div>
          </div>
        </section>
        <button type="button" className="reset" onClick={back}>
          선택과 체크를 지우고 다시 시작
        </button>
      </div>
      <dialog className="saved" ref={saveDialog} aria-labelledby="savedtitle">
        <div className="dialogTop">
          <b id="savedtitle">한 장으로 저장</b>
          <button onClick={() => saveDialog.current?.close()}>닫기 ×</button>
        </div>
        {link && (
          <div className="saveBody">
            <a
              className="route"
              download="첫통화준비표.png"
              href={link}
              onClick={() => write('이미지를 저장할 수 있어요.')}
            >
              준비표 PNG 내려받기 ↓
            </a>
            <p>저장이 안 되면 그림을 길게 누르세요. 선택한 상황, 자료 체크와 할 일이 포함됩니다.</p>
            <img alt="전화 대본과 준비물 체크를 담은 개인용 준비표" src={link} />
          </div>
        )}
      </dialog>
    </div>
  )
}
