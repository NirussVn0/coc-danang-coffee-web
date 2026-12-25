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
    window.recipes = (await import('/src/menu.ts')).drinks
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
    const recipes = await page.evaluate(() => window.recipes)
    const poses = [{ name: 'street', t: 0, recipe: recipes[1] }]
    for (const recipe of recipes) {
      const flavor = recipe.shot
      poses.push({ name: `order-${flavor}`, t: 0.32, recipe })
      for (let assembly = 0; assembly < 5; assembly++) {
        poses.push({ name: `part${assembly}-${flavor}`, t: 0.595, recipe, assembly })
      }
      for (const extra of [false, true]) {
        const suffix = extra ? '-cream' : ''
        poses.push({ name: `part5-${flavor}${suffix}`, t: 0.595, recipe, extra })
        for (const mixed of recipe.layer ? [false, true] : [false]) {
          const name = flavor + (mixed ? '-mixed' : '') + suffix
          poses.push({ name, t: 1, recipe, extra, mixed })
          poses.push({ name: `river-${name}`, t: 1, recipe, extra, mixed, river: true })
        }
      }
    }
    for (const pose of poses) {
      if (process.env.RIVER_ONLY && !pose.river) continue
      const data = await page.evaluate(
        ({ t, recipe, assembly = 5, extra = false, mixed = false, river = false }) => {
          window.engine.render({
            progress: t,
            dx: 0,
            dy: 0,
            seconds: 0,
            drink: recipe,
            assembly,
            cream: Number(recipe.id === 'muoi') + Number(extra),
            river,
            reduced: true,
            swirl: 0,
            mix: Number(mixed),
          })
          return window.shot.toDataURL('image/webp', 0.91).split(',')[1]
        },
        pose,
      )
      const path = 'public/stills/' + type + '-' + pose.name + '.webp'
      await writeFile(path, Buffer.from(data, 'base64'))
      console.log(path)
    }
  }
} finally {
  await browser.close()
}
