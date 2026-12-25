import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
const browser = await chromium.launch({
  executablePath: existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined,
})
try {
  const page = await browser.newPage()
  await page.route('**/src/main.ts*', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: 'import "/src/style.css"' }),
  )
  await page.routeWebSocket('**/*', () => {})
  await page.goto(process.env.COC_URL || 'http://localhost:5173/', { waitUntil: 'networkidle' })
  await mkdir('artifacts/models', { recursive: true })
  for (const variant of ['street', 'phin']) {
    const { data, meshes, size } = await page.evaluate(
      async (variant) => (await import('/scripts/model.ts')).model(variant),
      variant,
    )
    const path = 'artifacts/models/coc-' + variant + '.glb'
    await writeFile(path, Buffer.from(data, 'base64'))
    console.log(path, meshes, 'meshes, bounds', size)
  }
} finally {
  await browser.close()
}
