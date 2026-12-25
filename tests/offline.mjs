import { chromium } from 'playwright'
import { existsSync, readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH ||
    (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const context = await browser.newContext({
    offline: true,
    viewport: { width: 1366, height: 768 },
  })
  const page = await context.newPage()
  const failures = []
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) failures.push(r.url())
  })
  page.on('pageerror', (error) => {
    failures.push(error.message)
    console.error(error.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      failures.push(m.text().slice(0, 220))
      console.log(m.text().slice(0, 220))
    }
  })
  const html = readFileSync(new URL('../artifacts/COC.html', import.meta.url), 'utf8')
  await page.setContent(html, { waitUntil: 'load' })
  await page.waitForSelector('#stage[data-ready=true]')
  await page.waitForTimeout(700)
  await page.screenshot({ path: 'artifacts/offline.jpg', quality: 91 })
  await page.click('#intro .go')
  await page.waitForFunction(
    () => Math.abs(scrollY / (document.documentElement.scrollHeight - innerHeight) - 0.32) < 0.001,
  )
  await page.click('[data-drink=den]')
  await page.keyboard.press('End')
  await page.waitForSelector('#brew:not([hidden])')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const part of ['Đĩa lọc', 'Thân phin', 'Nước sôi', 'Nắp phin']) {
    await page.getByRole('button', { name: part }).click()
  }
  await page.click('#serve')
  await page.waitForFunction(
    () => Math.abs(scrollY + innerHeight - document.documentElement.scrollHeight) < 1,
  )
  assert.equal(await page.innerText('#flavor'), 'Đen đá')
  await page.click('#stir')
  await page.waitForTimeout(1800)
  assert.equal(
    await page.evaluate(() => document.querySelector('#stage').scrollTop),
    0,
    'End must scroll the document only',
  )
  await page.screenshot({ path: 'artifacts/offline-end.jpg', quality: 90 })
  assert.equal(await page.innerText('#stir'), 'Khuấy nữa')
  assert.deepEqual(failures, [])
  console.log('PASS standalone HTML offline, real WebGL, order and stir, zero network requests')
} finally {
  await browser.close()
}
