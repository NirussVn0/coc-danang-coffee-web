// Produce a file:// edition without changing how the hosted build loads WebGL on demand.
import { build } from 'vite'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const images = {}
for (const dir of ['stills', 'motion']) {
  for (const name of await readdir('public/' + dir)) {
    if (!name.endsWith('.webp')) continue
    if (dir === 'motion' && !/-milk-[0-4]\.webp$/.test(name)) continue
    if (/^(wide|tall)-(brew|part\d|order|river|mixed)\.webp$/.test(name)) continue
    images['./' + dir + '/' + name] =
      'data:image/webp;base64,' + (await readFile('public/' + dir + '/' + name)).toString('base64')
  }
}
for (const name of ['coc', 'frog']) {
  images['./' + name + '.svg'] =
    'data:image/svg+xml;base64,' + (await readFile('public/' + name + '.svg')).toString('base64')
}
const replacements = [
  ['/src/world/index.ts', "logo.src = './coc.svg'", "logo.src = window.embedded['./coc.svg']"],
  [
    '/src/main.ts',
    "'url(./stills/' + size + '-' + shot + '.webp)'",
    "'url(' + window.embedded['./stills/'+size+'-'+shot+'.webp'] + ')'",
  ],
  ['/src/motion.ts', 'image.src = url', 'image.src = window.embedded[url]'],
]
const result = await build({
  configFile: false,
  base: './',
  publicDir: false,
  plugins: [
    {
      name: 'portable-images',
      enforce: 'pre',
      transform(source, id) {
        const rule = replacements.find((r) => id.endsWith(r[0]))
        if (rule) {
          assert(source.includes(rule[1]), 'Update offline asset reference in ' + id)
          return source.replace(rule[1], rule[2])
        }
      },
    },
  ],
  build: {
    write: false,
    assetsInlineLimit: 10000000,
    modulePreload: false,
    cssCodeSplit: false,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})
const assets = result.output
const js = assets.find((a) => a.type === 'chunk').code
const css = assets.find((a) => a.fileName.endsWith('.css')).source
let html = assets.find((a) => a.fileName === 'index.html').source
assert.equal(assets.filter((a) => a.type === 'chunk').length, 1)
html = html
  .replace(/<script[^>]+src="[^"]+\.js"[^>]*><\/script>/g, '')
  .replace(/<link[^>]+href="[^"]+\.css"[^>]*>/g, () => '<style>' + css + '</style>')
  .replaceAll('./coc.svg', images['./coc.svg'])
  .replaceAll('./frog.svg', images['./frog.svg'])
  .replace(
    '</body>',
    () =>
      '<script>window.embedded=' +
      JSON.stringify(images) +
      '</script><script type="module">' +
      js.replaceAll('</script', '<\\/script') +
      '</script></body>',
  )
const licenses = await Promise.all(
  (await readdir('public/licenses')).map((name) => readFile('public/licenses/' + name, 'utf8')),
)
html += '\n<!-- ' + licenses.join('\n').replaceAll('--', '- -') + ' -->'
await mkdir('artifacts', { recursive: true })
await writeFile('artifacts/COC.html', html)
console.log('Wrote artifacts/COC.html')
