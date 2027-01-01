import type { Guide } from './guide'
import { marks, questions, labelWeek, type QuestionId } from './model'
import { checked } from './sources'
import { site } from './site'

/** Local canvas only. No upload, image fetch or DOM serialization. */
export async function drawNote(
  g: Guide,
  checks: string[],
  q: QuestionId,
  week: string,
  topic: string,
  plan?: string,
) {
  await Promise.allSettled([
    document.fonts.load('740 20px LetterSans'),
    document.fonts.load('20px LetterSerif'),
  ])
  const c = document.createElement('canvas')
  const W = 1080,
    margin = 70,
    width = W - 2 * margin
  c.width = W
  c.height = 3100
  const p = c.getContext('2d')
  if (!p) throw Error('canvas')
  const ink = '#222c2c',
    ash = '#515d5d',
    red = '#a33221'
  p.fillStyle = '#fffcf3'
  p.fillRect(0, 0, W, c.height)
  let y = 96
  function line(txt: string, size: number, weight: number, color = ink, x = margin, serif = false) {
    const ctx = p!
    ctx.font = weight + ' ' + size + 'px ' + (serif ? 'LetterSerif,serif' : 'LetterSans,sans-serif')
    ctx.fillStyle = color
    ctx.fillText(txt, x, y, W - margin - x)
  }
  function wrap(txt: string, size: number, weight = 550, color = ink) {
    const ctx = p!
    ctx.font = weight + ' ' + size + 'px LetterSans, sans-serif'
    let buf = ''
    for (const word of txt.split(' ')) {
      if (ctx.measureText(buf + ' ' + word).width > width && buf) {
        line(buf, size, weight, color)
        y += Math.round(size * 1.45)
        buf = ''
      }
      buf += buf ? ' ' + word : word
    }
    if (buf) line(buf, size, weight, color)
    y += Math.round(size * 1.45)
  }
  function rule() {
    p!.strokeStyle = '#a5a497'
    p!.lineWidth = 2
    p!.setLineDash([8, 7])
    p!.beginPath()
    p!.moveTo(margin, y)
    p!.lineTo(W - margin, y)
    p!.stroke()
    p!.setLineDash([])
    y += 65
  }
  p.fillStyle = '#f5d184'
  p.fillRect(0, 0, W, 142)
  line('빈 월급봉투    /    첫 통화 준비표', 42, 760, ink, margin, true)
  line(topic, 31, 780, red, 760)
  y = 222
  line(g.contact.name, 39, 800)
  y += 99
  line(g.contact.phone, 91, 810, red)
  y += 62
  line(g.contact.hours + ' · ' + g.contact.fee, 31, 550, ash)
  y += 40
  rule()
  line('전화로 읽을 말', 34, 800, red)
  y += 70
  wrap(g.line, 46, 730)
  y += 20
  wrap(g.extra, 40, 650)
  y += 5
  rule()
  line('곁에 둘 자료  /  준비 예시', 34, 800, red)
  y += 70
  for (const item of g.material) {
    p.lineWidth = 3
    p.strokeStyle = ink
    p.strokeRect(margin, y - 30, 33, 33)
    if (checks.includes(item)) {
      p.strokeStyle = red
      p.lineWidth = 6
      p.beginPath()
      p.moveTo(margin + 4, y - 17)
      p.lineTo(margin + 15, y - 5)
      p.lineTo(margin + 38, y - 36)
      p.stroke()
    }
    line(item, 36, 650, ink, margin + 58)
    y += 63
  }
  if (plan) {
    rule()
    line('통화 뒤 할 일', 34, 800, red)
    y += 65
    wrap(plan, 39, 720)
    y += 10
  }
  rule()
  wrap(g.note, 32, 530, ash)
  y += 16
  wrap(
    '출처: GenRank.com   ·   ' +
      questions[q].short +
      ' 추천 질문   ·   ' +
      labelWeek(week) +
      ' 시작 주',
    27,
    680,
  )
  wrap(
    (g.override
      ? '근로자 여부 확인을 우선함'
      : '‘' + marks[g.gap] + '’ 표기 ' + g.hits + ' / ' + g.count + '건') +
      '   ·   기관 안내 확인 ' +
      checked,
    27,
    550,
    ash,
  )
  wrap('개인 메모입니다. 신고 접수나 지원 확정을 뜻하지 않습니다.', 28, 600, ash)
  line(site + '/about', 27, 650, red)
  y += 58
  if (y > c.height) throw Error('height')
  const output = document.createElement('canvas')
  output.width = W
  output.height = y
  const to = output.getContext('2d')
  if (!to) throw Error('output')
  to.drawImage(c, 0, 0)
  return output.toDataURL('image/png')
}
