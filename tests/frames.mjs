// Optional offline bake for software-only WebGL. Every tile is rendered by the live scene.
import { chromium } from 'playwright'
import { writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
const browser = await chromium.launch({
  executablePath: existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  await page.route('**/src/main.ts*', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: 'import "/src/style.css"' }),
  )
  await page.routeWebSocket('**/*', () => {})
  await page.goto(process.env.COC_URL || 'http://localhost:5173/', { waitUntil: 'networkidle' })
  await page.evaluate(async () => {
    window.drink = (await import('/src/menu.ts')).drinks[1]
    const { createWorld } = await import('/src/world/index.ts')
    window.shot = document.createElement('canvas')
    window.atlas = document.createElement('canvas')
    window.engine = await createWorld(window.shot)
  })
  await mkdir('public/motion', { recursive: true })
  for (const [type, width, height] of [
    ['wide', 720, 420],
    ['tall', 416, 600],
  ]) {
    await page.evaluate(
      ([w, h]) => {
        window.engine.resize(w, h)
        window.atlas.width = w * 4
        window.atlas.height = h * 3
      },
      [width, height],
    )
    for (let i = 0; i < 5; i++) {
      if (process.env.SHEETS && !process.env.SHEETS.split(',').includes(String(i))) continue
      const path = 'public/motion/' + type + '-milk-' + i + '.webp'
      if (process.argv.includes('--resume') && existsSync(path)) continue
      const data = await page.evaluate((group) => {
        const c = window.atlas.getContext('2d')
        const { width: w, height: h } = window.shot
        c.clearRect(0, 0, 4 * w, 3 * h)
        for (let k = 0; k < 12; k++) {
          let t = (group * 12 + k) / 119
          window.engine.render({
            progress: t,
            dx: 0,
            dy: 0,
            seconds: 0,
            drink: window.drink,
            reduced: true,
            swirl: 0,
            mix: 0,
          })
          c.drawImage(window.shot, (k % 4) * w, Math.floor(k / 4) * h)
        }
        return window.atlas.toDataURL('image/webp', 0.79).split(',')[1]
      }, i)
      await writeFile(path, Buffer.from(data, 'base64'))
      console.log(path, Math.round((data.length * 0.75) / 1024) + ' KiB')
    }
  }
} finally {
  await browser.close()
}
