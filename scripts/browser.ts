/** Run after a production build, with npm start in a separate terminal.
 * No outside page, real call, clipboard write on the host, or form submission. */
import assert from 'node:assert/strict'
import { chromium, type Page } from 'playwright-core'
import { topicIds, topics } from '../lib/guide'
import { ids, questions, validSnapshot } from '../lib/model'
import { site } from '../lib/site'
import copy from '../data/week.json'

const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:3000').origin
const local = new Set(['localhost', '127.0.0.1', '[::1]']).has(new URL(base).hostname)
const widths = local ? [320, 360, 390, 430, 568, 740, 741, 768, 820, 1024, 1280, 1536] : [360, 1280]
const problems: string[] = []
const secrecy = /grk_[a-zA-Z0-9_-]{12,}|response_text|GENRANK_API_KEY|VERCEL_OIDC_TOKEN/
async function layout(p: Page, label: string) {
  const issues = await p.evaluate(() => {
    const overflow = [
      ...document.querySelectorAll<HTMLElement>(
        'h1,h2,.dial,.topicList button,.contact,.tune label,.dial strong,.sheetbody,.credit,.stubTop,.counter,.mast,.sheet,.afterLine,.call,.route,.extra,.credit,.finding,.editor a,.saved[open]',
      ),
    ].filter(
      (e) =>
        e.getBoundingClientRect().height && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0,
    )
    return [
      document.documentElement.scrollWidth > innerWidth ? 'page' : '',
      ...overflow.map((el) => el.className || el.tagName),
    ].filter(Boolean)
  })
  assert.deepEqual(issues, [], label + ' / ' + issues.join(','))
}
async function run() {
  const b = await chromium.launch()
  try {
    const paths = [
      '/',
      '/about',
      '/demo',
      ...ids.map((k) => '/q/' + questions[k].slug),
      ...topicIds.map((k) => '/guide/' + k),
    ]
    const names = new Set<string>(),
      assets = new Set<string>(),
      descriptions = new Set<string>()
    const sitemap = await (await fetch(base + '/sitemap.xml')).text()
    const robots = await (await fetch(base + '/robots.txt')).text()
    assert.ok(!/^Disallow:\s*\/\s*$/im.test(robots))
    const api = await fetch(base + '/api/week')
    assert.ok(api.ok)
    const json = await api.text()
    assert.ok(validSnapshot(JSON.parse(json).data))
    assert.doesNotMatch(json, secrecy)
    const read = await b.newPage({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 820 },
    })
    for (const path of paths) {
      assert.ok(sitemap.includes('<loc>' + site + path + '</loc>'), path)
      const res = await read.goto(base + path, { waitUntil: 'domcontentloaded' })
      assert.equal(res?.status(), 200, path)
      assert.ok(!/noindex/i.test(res?.headers()['x-robots-tag'] || ''), path)
      const html = await read.content()
      assert.doesNotMatch(html, secrecy)
      assert.ok(
        !/noindex/.test((await read.locator('meta[name="robots"]').getAttribute('content')) || ''),
      )
      assert.ok((await read.locator('main h1').innerText()).trim())
      const canonical = await read.locator('link[rel="canonical"]').getAttribute('href')
      assert.equal(new URL(canonical!).href, new URL(path, site).href)
      const og = await read.locator('meta[property="og:image"]').getAttribute('content')
      assert.ok(og && og.startsWith(site + '/share/'))
      const image = await fetch(base + new URL(og).pathname, { method: 'HEAD' })
      assert.equal(image.status, 200)
      assert.match(image.headers.get('content-type') || '', /image\/png/)
      names.add(await read.title())
      assets.add(og)
      descriptions.add(
        (await read.locator('meta[name="description"]').getAttribute('content')) || '',
      )
      const out = await read.locator('main').innerText()
      assert.ok(out.includes('GenRank.com'), path)
      assert.ok((await read.locator('main a[href*="genrank.com/ko-kr/q/"]').count()) >= 1)
      if (path.startsWith('/guide')) assert.ok(out.includes('첫 통화 준비표'))
      await layout(read, 'SSR ' + path)
    }
    for (const group of [names, assets, descriptions]) assert.equal(group.size, paths.length)
    await read.close()
    console.log(paths.length + ' public, indexable, distinguishable HTML pages and source links')
    async function page(width: number, motion = false) {
      const p = await b.newPage({
        viewport: { width, height: width < 500 ? 810 : 900 },
        locale: 'ko-KR',
        hasTouch: width < 640,
        isMobile: width < 640,
        timezoneId: 'Asia/Seoul',
        reducedMotion: motion ? 'no-preference' : 'reduce',
        acceptDownloads: true,
      })
      p.setDefaultTimeout(8000)
      p.on('pageerror', (e) => problems.push(e.message.slice(0, 130)))
      p.on('request', (r) => {
        if (!r.url().startsWith('http')) return
        const u = new URL(r.url())
        if (u.origin !== base || r.method() !== 'GET' || (u.pathname === '/api/week' && u.search))
          problems.push(r.method() + ' ' + u.origin + u.pathname)
      })
      await p.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', {
          value: {
            writeText() {
              return Promise.reject(new Error('Test clipboard rejection'))
            },
          },
        })
      })
      return p
    }
    const expected = ['1350', '1350', '1588-0075', '132', '1644-3119', '1350']
    for (const width of widths) {
      const p = await page(width, width === 1280)
      await p.goto(base, { waitUntil: 'networkidle' })
      await layout(p, width + ' cover')
      if (width === 1280) {
        const knob = await p.locator('.handle').boundingBox(),
          line = await p.locator('.tear').boundingBox()
        assert.ok(knob && line)
        const x = knob.x + 12,
          y = knob.y + 12
        await p.mouse.move(x, y)
        await p.mouse.down()
        await p.mouse.move(x + line.width * 0.12, y, { steps: 4 })
        await p.mouse.up()
        assert.ok(await p.locator('.tear').isVisible(), 'a short drag should cancel')
        await p.mouse.move(x, y)
        await p.mouse.down()
        await p.mouse.move(x + line.width * 0.7, y + 8, { steps: 7 })
        await p.mouse.up()
      } else if (width === 768) {
        await p.locator('.tear').focus()
        await p.keyboard.press('Enter')
      } else {
        await p.locator('.qpick button').last().click()
        assert.equal(await p.locator('.qpick button').last().getAttribute('aria-pressed'), 'true')
        await p.locator('.ledger summary').click()
        await p.locator('.ledger li button').first().click()
        assert.equal(
          await p.locator('.ledger li button').first().getAttribute('aria-pressed'),
          'true',
        )
        await layout(p, width + ' detail')
        if (width < 640) await p.locator('.tear').tap()
        else await p.locator('.shortcut').click()
      }
      await p.locator('.sheet').waitFor()
      await p.locator('select').first().selectOption('left')
      await p.locator('select').last().selectOption('two')
      assert.match(await p.locator('blockquote').innerText(), /퇴직했는데 두 달 치/)
      for (let i = 0; i < topicIds.length; i++) {
        await p.locator('.topicList button').nth(i).click()
        assert.equal(await p.locator('.stubTop b').innerText(), topics[topicIds[i]])
        assert.equal(await p.locator('.dial strong').innerText(), expected[i])
        assert.equal(
          await p.locator('.dial a').getAttribute('href'),
          'tel:' + expected[i].replaceAll('-', ''),
        )
        assert.equal(await p.locator('.checklist input').count(), 3)
        assert.ok(
          await p
            .locator('.sheetbody>.route')
            .getAttribute('href')
            ?.then((s) => s?.startsWith('https://')),
        )
        await layout(p, width + ' ' + topicIds[i])
      }
      await p.locator('.topicList button').first().click()
      await p.locator('.switchQ').click()
      await p.locator('.sheetButtons button').first().click()
      const backup = await p.locator('textarea').inputValue()
      assert.ok(backup.includes(await p.locator('.afterLine p').innerText()))
      await p.locator('.rehearse').click()
      for (let i = 1; i <= 3; i++) {
        assert.match(await p.locator('.counter').innerText(), new RegExp(i + ' / 3'))
        assert.equal(await p.locator('.reader a').count(), 0)
        await p.locator('.cueButtons .route').click()
      }
      assert.equal(await p.locator('.reader a').getAttribute('href'), 'tel:1350')
      await p.keyboard.press('Escape')
      assert.ok(!(await p.locator('dialog[open]').count()))
      if (width === 360 || width === 1280) {
        await p.locator('.checklist input').first().check()
        assert.equal(await p.locator('.checkHeading span').innerText(), '1 / 3')
        await p.locator('.afterCall summary').click()
        await p.locator('.planChoices button').first().click()
        assert.ok((await p.locator('.afterCall summary').innerText()).includes('다시 전화하기'))
        await p.locator('.planLinks button').last().click()
        await p.locator('.saved img').waitFor()
        const dims = await p.locator('.saved img').evaluate(async (el: HTMLImageElement) => {
          await el.decode()
          return [el.naturalWidth, el.naturalHeight]
        })
        assert.equal(dims[0], 1080)
        assert.ok(dims[1] > 1100 && dims[1] < 3100)
        const [image] = await Promise.all([
          p.waitForEvent('download'),
          p.locator('.saved .route').click(),
        ])
        assert.equal(image.suggestedFilename(), '첫통화준비표.png')
        assert.equal(await image.failure(), null)
        await p.keyboard.press('Escape')
        if (await p.locator('.when').count()) {
          await p.locator('.planLinks button').first().click()
          await p.locator('.when[open]').waitFor()
          await p.locator('.pref button').last().click()
          assert.match(await p.locator('.when summary b').innerText(), /1[3-7]:[0-5]0/)
          const [event] = await Promise.all([p.waitForEvent('download'), p.locator('.cal').click()])
          const ics = await event.createReadStream()
          let text = ''
          ics.setEncoding('utf8')
          for await (const part of ics) text += part
          assert.ok(
            text.includes('SUMMARY:전화할 일') &&
              !/임금|체불|상담|LOCATION:|DESCRIPTION:/.test(text),
          )
        }
      }
      if (width === 360 || width === 1280) {
        await p.locator('.continue').click()
        assert.equal(await p.locator('.stubTop b').innerText(), '진정 접수 후')
        assert.equal(await p.locator('select').first().inputValue(), 'left')
        assert.ok(!(await p.locator('.afterCall summary').innerText()).includes('다시 전화하기'))
        await p.locator('.afterCall summary').click()
        await p.locator('.continue').click()
        assert.equal(await p.locator('.dial strong').innerText(), '1588-0075')
      }
      assert.equal(await p.evaluate(() => localStorage.length + sessionStorage.length), 0)
      await p.locator('.reset').click()
      await p.locator('.shortcut').click()
      assert.equal(await p.locator('select').first().inputValue(), 'unset')
      assert.equal(await p.locator('.checkHeading span').innerText(), '0 / 3')
      await p.close()
    }
    console.log(
      'Mobile, keyboard and pointer controls, contacts and private exports at ' +
        widths.join(', ') +
        'px',
    )
    const video = await page(390)
    await video.goto(base + '/demo')
    const media = await video.locator('video').evaluate(async (v: HTMLVideoElement) => {
      v.muted = true
      v.textTracks[0].mode = 'hidden'
      await v.play()
      const start = Date.now()
      while (!v.currentTime || !v.textTracks[0].cues?.length) {
        if (Date.now() - start > 7500) throw Error('No caption cues or video did not play')
        await new Promise((resolve) => setTimeout(resolve, 100))
      }
      v.pause()
      return [v.videoWidth, v.videoHeight, v.duration, v.textTracks[0].cues.length]
    })
    assert.deepEqual(media, [1920, 1080, 60, 11])
    await video.close()
    console.log('Playable MP4 and Korean captions', media)
    if (local) {
      for (const condition of [
        'timeout',
        'empty',
        'error',
        'waiting',
        'slow',
        'bad-payload',
      ] as const) {
        const p = await page(390)
        const rollover = new Date(new Date(copy.week).getTime() + 8 * 86_400_000)
        await p.clock.setFixedTime(rollover)
        let calls = 0
        await p.route('**/api/week', async (r) => {
          calls++
          if (condition === 'slow') await new Promise((r) => setTimeout(r, 2300))
          await r.fulfill({
            json:
              condition === 'bad-payload'
                ? {}
                : { state: condition === 'slow' ? 'waiting' : condition, data: copy },
          })
        })
        await p.goto(base)
        await p
          .locator('.weekNote')
          .filter({
            hasText:
              condition === 'slow'
                ? /늦어지고/
                : condition === 'empty'
                  ? /유효/
                  : condition === 'timeout'
                    ? /늦어/
                    : condition === 'waiting'
                      ? /준비되지/
                      : /불러오지/,
          })
          .waitFor({ timeout: 5000 })
        await p.locator('.shortcut').click()
        assert.equal(await p.locator('.dial strong').innerText(), '1350')
        if (condition === 'slow')
          await p
            .locator('.weekNote')
            .filter({ hasText: /준비되지/ })
            .waitFor()
        assert.equal(calls, 1)
        await p.close()
      }
      console.log(
        'New week, slow response, timeout, empty, service error, invalid data and split weeks',
      )
    }
    assert.deepEqual(problems, [])
  } finally {
    await b.close()
  }
}
run().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
