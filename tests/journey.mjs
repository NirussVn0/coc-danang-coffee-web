import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'

const output = 'artifacts/qa'
await mkdir(output, { recursive: true })
const server = await preview({ preview: { port: 4181, host: '127.0.0.1', open: false } })
const base = server.resolvedUrls.local[0] + '?stats'
const chromiumPath =
  process.env.CHROMIUM_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)
const browser = await chromium.launch({
  executablePath: chromiumPath,
  args: ['--enable-unsafe-swiftshader'],
})
const errors = [],
  checks = [],
  captures = []
const summary = { browser: browser.version(), errors, checks, captures }

const monitor = (page) => {
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error' || /INVALID_|Failed to load|GL_INVALID|shader error/i.test(e.text()))
      errors.push(e.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  page.on('requestfailed', (r) => {
    if (!/ABORTED/.test(r.failure().errorText)) errors.push(r.failure().errorText + ' ' + r.url())
  })
}
function pass(message) {
  checks.push(message)
  console.log('PASS', message)
}
async function loaded(page) {
  await page.waitForSelector('#stage[data-ready=true]', { timeout: 30000 })
  await page.evaluate(() => document.fonts.ready)
  await page.waitForFunction(() => window.journeyStats().settled)
}
async function settle(page, n) {
  await page.waitForFunction(
    (n) => Math.abs(window.journeyStats().progress - n) < 0.001 && window.journeyStats().settled,
    n,
    { timeout: 22000 },
  )
  await page.waitForTimeout(390)
}
async function jump(page, n) {
  await page.evaluate(
    (n) =>
      scrollTo({
        top: Math.round((document.documentElement.scrollHeight - innerHeight) * n),
        behavior: 'instant',
      }),
    n,
  )
  await settle(page, n)
}
async function capture(page, name, expected) {
  const { width, height } = page.viewportSize()
  const info = await page.evaluate(() => {
    const stats = window.journeyStats()
    const bounds = [
      ...document.querySelectorAll(
        'header a,header button,footer button,.act:not([hidden]) h1,.act:not([hidden]) h2,.act:not([hidden]) a,.act:not([hidden]) button',
      ),
    ]
      .map((el) => {
        const { x, y, width, height } = el.getBoundingClientRect()
        if (!width || !height) return null
        return [
          el.innerText || el.id,
          Math.round(x),
          Math.round(y),
          Math.round(x + width),
          Math.round(y + height),
        ]
      })
      .filter(Boolean)
    const overflow =
      document.documentElement.scrollWidth > innerWidth ||
      document.querySelector('#stage').scrollTop > 0
    return { stats, bounds, overflow }
  })
  assert.equal(info.stats.act, expected, name + ' chapter')
  assert.equal(info.overflow, false, name + ' overflow')
  for (const [label, x, y, right, bottom] of info.bounds) {
    assert.ok(
      x >= 0 && y >= 0 && right <= width + 1 && bottom <= height + 1,
      name + ' ' + label + ' clipped ' + [x, y, right, bottom],
    )
  }
  await page.screenshot({ path: output + '/' + name + '.jpg', quality: 92 })
  captures.push({ name, width, height, ...info.stats })
}
async function brew(page, captureDrops = false) {
  const pieces = page.locator('#parts button')
  await page.waitForSelector('#brew:not([hidden])')
  assert.equal(await page.isVisible('#serve'), false)
  assert.equal(await pieces.nth(1).isEnabled(), false)
  for (let i = 0; i < 4; i++) {
    await pieces.nth(i).click()
    if (i < 3) {
      await page.waitForSelector(`#parts button:nth-child(${i + 2}):enabled`)
      assert.equal(await page.isVisible('#serve'), false)
      assert.equal(await pieces.nth(i).isEnabled(), false)
    }
  }
  if (captureDrops) {
    await page.waitForFunction(() => window.journeyStats().assembly > 4.1)
    await capture(page, '1440-drop', 2)
    await page.waitForFunction(() => window.journeyStats().assembly > 4.54)
    await capture(page, '1440-splash', 2)
  }
  await page.waitForSelector('#serve:visible')
  assert.equal(await page.innerText('#instruction'), 'Pha xong rồi!')
}
async function touchScroll(page) {
  const cdp = await page.context().newCDPSession(page)
  let touchPoints = [{ x: 185, y: 705 }]
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints })
  for (let k = 1; k <= 12; k++) {
    touchPoints = [{ x: 185, y: 705 - k * 37 }]
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints })
    await page.waitForTimeout(20)
  }
  await page.waitForTimeout(220)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await page.waitForFunction(() => scrollY > 200)
  await cdp.detach()
}
async function timing(page) {
  const result = await page.evaluate(async () => {
    const before = window.journeyStats().tiles
    const frames = []
    const duration = 4200
    await new Promise((resolve) => {
      const loop = (t) => {
        if (!frames.length || t - frames[0] < duration) {
          frames.push(t)
          scrollTo(
            0,
            Math.round(
              ((document.documentElement.scrollHeight - innerHeight) * (t - frames[0])) / duration,
            ),
          )
          requestAnimationFrame(loop)
        } else resolve()
      }
      requestAnimationFrame(loop)
    })
    const deltas = frames
      .slice(1)
      .map((t, i) => t - frames[i])
      .sort((a, b) => a - b)
    return {
      ms: duration,
      animationFrames: frames.length,
      meanRafHz: +((1000 * frames.length) / duration).toFixed(1),
      medianFrameMs: +deltas[Math.floor(deltas.length / 2)].toFixed(1),
      p95FrameMs: +deltas[Math.floor(0.95 * deltas.length)].toFixed(1),
      motionFrames: window.journeyStats().tiles - before,
    }
  })
  return result
}

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  monitor(page)
  await page.goto(base, { waitUntil: 'networkidle' })
  await loaded(page)
  await capture(page, '1440-start', 0)
  summary.engine = await page.evaluate(() => window.journeyStats())
  summary.resources = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .map(({ name, transferSize, encodedBodySize }) => [
        new URL(name).pathname,
        transferSize,
        encodedBodySize,
      ]),
  )
  pass('WebGL 2, local resources, Vietnamese hero')
  await page.click('#sound')
  assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'true')
  await page.click('#sound')
  assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'false')
  await page.click('#index')
  await page.waitForSelector('#map[open]')
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('#map').isVisible(), false)
  pass('Audio toggle, menu, Escape')
  await page.click('#sunlight')
  assert.equal(await page.innerText('time'), '17:30')
  await page.click('#sunlight')
  await page.click('#rotate')
  await page.waitForFunction(() => window.journeyStats().angle > 1)
  await page.waitForFunction(() => window.journeyStats().angle === 0)
  await page.mouse.move(930, 330)
  await page.mouse.down()
  await page.mouse.move(1050, 330, { steps: 5 })
  await page.mouse.up()
  assert.ok(await page.evaluate(() => window.journeyStats().angle < -0.4))
  await page.mouse.down()
  await page.mouse.move(930, 330, { steps: 5 })
  await page.mouse.up()
  await page.waitForTimeout(450)
  pass('Sunset, full rotation and pointer drag without navigation')
  await page.mouse.wheel(0, 430)
  await page.waitForFunction(() => scrollY > 200)
  await jump(page, 0)
  await page.mouse.click(1440 * 0.682, 900 * 0.36)
  await settle(page, 0.32)
  await capture(page, '1440-order', 1)
  pass('Wheel and mascot raycast')
  await page.click('[data-drink=bac]')
  assert.match(await page.innerText('#recipe'), /Hai lớp sữa/)
  await page.click('[data-drink=muoi]')
  assert.match(await page.innerText('#remember'), /mằn mặn/)
  await page.click('#less')
  await page.click('#extra')
  await page.click('[data-drink=den]')
  await page.waitForTimeout(1100)
  assert.equal(await page.getAttribute('[data-drink=den]', 'aria-pressed'), 'true')
  await page.click('#next')
  await settle(page, 0.595)
  await capture(page, '1440-brew', 2)
  await page.keyboard.press('End')
  await settle(page, 0.595)
  assert.equal(await page.evaluate(() => window.journeyStats().assembly), 0)
  await page.click('#sound')
  await brew(page, true)
  // Halfway through lifting the phin, reversing must retrace the same camera path.
  for (const t of [0.71, 0.85, 0.72, 0.595]) {
    await jump(page, t)
    const camera = await page.evaluate(() => window.journeyStats().cameraProgress)
    assert.ok(Math.abs(camera - t) < 0.001, `Camera jumped from ${t} to ${camera}`)
    if (t === 0.71) await capture(page, '1440-lift', 2)
  }
  pass('Reversible phin lift and glass reveal')
  await page.keyboard.press('ArrowRight')
  await settle(page, 1)
  await capture(page, '1440-black', 3)
  assert.equal(await page.innerText('#flavor'), 'Đen đá')
  assert.equal(await page.innerText('#custom'), 'Ít đá · Thêm kem')
  await page.click('#view-river')
  await page.click('#dragon')
  await page.waitForFunction(
    () => Number(getComputedStyle(document.querySelector('.flame')).opacity) > 0.8,
  )
  const flame = await page.locator('.flame').boundingBox()
  const jaw = await page.locator('.flame + path').boundingBox()
  assert.ok(flame.x > 0 && flame.x + flame.width >= jaw.x && flame.y + flame.height > jaw.y)
  await capture(page, '1440-river', 3)
  await page.waitForSelector('#scenery.firing', { state: 'detached' })
  await page.click('#dragon')
  await page.waitForFunction(
    () => Number(getComputedStyle(document.querySelector('.flame')).opacity) > 0.8,
  )
  await page.click('#view-river')
  assert.equal(await page.locator('.flame').evaluate((el) => getComputedStyle(el).opacity), '0')
  pass('Four recipes, extras, brew gate, manual assembly and bridge')
  pass('Black order, timeline, next button and keyboard')
  await page.reload({ waitUntil: 'networkidle' })
  await loaded(page)
  await jump(page, 0.32)
  assert.match(await page.innerText('#remember'), /đen đá như bữa trước/)
  await page.click('[data-drink=sua]')
  await page.waitForTimeout(850)
  await page.click('#index')
  await page.click('#map a[href="#ngoi-choi"]')
  await settle(page, 0.595)
  await page.click('#pause')
  await brew(page)
  await page.click('#serve')
  await settle(page, 1)
  await capture(page, '1440-milk', 3)
  await page.click('#pause')
  assert.equal(await page.innerText('#flavor'), 'Sữa đá')
  await page.mouse.click(1440 * 0.66, 900 * 0.68)
  await page.waitForSelector('#stir:text("Khuấy nữa")')
  await page.waitForTimeout(1900)
  await capture(page, '1440-stir', 3)
  await page.click('#taste .replay')
  await settle(page, 0)
  pass('Persist, change order, index jump, glass raycast, stir and replay')
  summary.performance = await timing(page)
  console.log('Scroll measurements', summary.performance)
  await jump(page, 0)
  await page.keyboard.press('End')
  await settle(page, 0.595)
  await page.keyboard.press('Home')
  await settle(page, 0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.click('#next')
  await settle(page, 0.32)
  await page.click('#prev')
  await settle(page, 0)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  pass('Fast reverse, End/Home, reduced motion')
  for (const [width, height] of [
    [1366, 768],
    [1920, 1080],
    [768, 1024],
    [360, 800],
    [390, 844],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height })
    for (const [t, n, suffix] of [
      [0, 0, 'start'],
      [0.32, 1, 'order'],
      [0.595, 2, 'brew'],
      [1, 3, 'milk'],
    ]) {
      if (n === 3) {
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await brew(page)
        await page.emulateMedia({ reducedMotion: 'no-preference' })
      }
      await jump(page, t)
      await capture(page, width + '-' + suffix, n)
    }
    pass('All chapters at ' + width + 'x' + height)
    await jump(page, 0)
  }
  await page.close()
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  })
  monitor(phone)
  await phone.goto(base)
  await loaded(phone)
  await touchScroll(phone)
  await jump(phone, 0)
  await phone.tap('#intro .go')
  await settle(phone, 0.32)
  await phone.tap('[data-drink=den]')
  assert.equal(await phone.getAttribute('[data-drink=den]', 'aria-pressed'), 'true')
  await phone.tap('#index')
  await phone.tap('#map a[href="#ngoi-choi"]')
  await phone.emulateMedia({ reducedMotion: 'reduce' })
  await settle(phone, 0.595)
  const brewScroll = await phone.evaluate(() => scrollY)
  await brew(phone)
  assert.equal(await phone.evaluate(() => scrollY), brewScroll, 'Assembly keeps chapter position')
  await phone.tap('#serve')
  await settle(phone, 1)
  await phone.tap('#stir')
  await phone.waitForSelector('#stir:text("Khuấy nữa")')
  await phone.tap('#view-river')
  await phone.tap('#dragon')
  await phone.waitForFunction(() => Number(getComputedStyle(document.querySelector('.flame')).opacity) > 0.8)
  const mobileFire = await phone.locator('.flame').boundingBox()
  assert.ok(mobileFire.x > 0 && mobileFire.width > 30, 'Fire must stay visible on the left bank')
  await capture(phone, 'phone-river', 3)
  await phone.tap('#view-river')
  assert.equal(await phone.locator('.flame').evaluate((el) => getComputedStyle(el).opacity), '0')
  pass('Mobile viewport, touch scroll, taps, chapter selection and stir')
  await phone.close()
  const fallback = await browser.newPage({ viewport: { width: 1280, height: 780 } })
  monitor(fallback)
  await fallback.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (id, ...rest) {
      return id === 'webgl2' ? null : original.call(this, id, ...rest)
    }
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('disabled')
      },
    })
  })
  await fallback.goto(base, { waitUntil: 'networkidle' })
  await fallback.waitForSelector('#stage[data-ready=fallback]')
  await fallback.click('#intro .go')
  await fallback.waitForSelector('#order:not([hidden])')
  for (const [id, flavor] of Object.entries({
    den: 'black',
    bac: 'latte',
    muoi: 'salt',
    sua: 'milk',
  })) {
    await fallback.click(`[data-drink=${id}]`)
    assert.ok(
      await fallback
        .locator('#poster')
        .evaluate((el, name) => el.style.backgroundImage.includes(`order-${name}.webp`), flavor),
    )
  }
  await fallback.click('[data-drink=den]')
  await fallback.keyboard.press('End')
  await fallback.emulateMedia({ reducedMotion: 'reduce' })
  await brew(fallback)
  await fallback.click('#serve')
  await fallback.waitForFunction(() =>
    getComputedStyle(document.querySelector('#poster')).backgroundImage.includes('wide-black'),
  )
  await fallback.waitForTimeout(440)
  await fallback.click('#view-river')
  assert.match(
    await fallback.locator('#poster').evaluate((el) => el.style.backgroundImage),
    /river-black\.webp/,
  )
  await fallback.screenshot({ path: output + '/fallback.jpg', quality: 92 })
  pass('No WebGL and no storage')
  assert.deepEqual(errors, [])
  pass('Zero unexpected page, network or WebGL errors')
} finally {
  await writeFile(output + '/results.json', JSON.stringify(summary, null, 2))
  await browser.close()
  await server.close()
}
