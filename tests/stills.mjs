// Render our own WebGL models into transparent, responsive fallback images.
// Run with Vite's development server listening on localhost:5173.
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
    const { createWorld } = await import('/src/world/index.ts')
    window.shot = document.createElement('canvas')
    window.engine = await createWorld(window.shot)
  })
  await mkdir('public/stills', { recursive: true })
  for (const [type, width, height] of [
    ['wide', 1664, 1056],
    ['tall', 760, 1552],
  ]) {
    await page.evaluate(([w, h]) => window.engine.resize(w, h), [width, height])
    for (const [name, t] of [
      ['street', 0],
      ['order', 0.32],
      ...Array.from({ length: 6 }, (_, i) => ['part' + i, 0.595]),
      ['latte', 1],
      ['salt', 1],
      ['river', 1],
      ['milk', 1],
      ['black', 1],
      ['mixed', 1],
    ]) {
      const data = await page.evaluate(
        ([t, name]) => {
          window.engine.render({
            progress: t,
            dx: 0,
            dy: 0,
            seconds: 0,
            milk: name !== 'black',
            assembly: name.startsWith('part') ? Number(name.slice(4)) : 5,
            latte: name === 'latte',
            cream: Number(name === 'salt'),
            river: name === 'river',
            reduced: true,
            swirl: 0,
            mix: Number(name === 'mixed'),
          })
          return window.shot.toDataURL('image/webp', 0.91).split(',')[1]
        },
        [t, name],
      )
      const path = 'public/stills/' + type + '-' + name + '.webp'
      await writeFile(path, Buffer.from(data, 'base64'))
      console.log(path)
    }
  }
} finally {
  await browser.close()
}
