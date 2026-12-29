import { build } from 'esbuild'
import { readFile, writeFile, mkdir, cp } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const require = createRequire(import.meta.url)
process.chdir(dirname(fileURLToPath(import.meta.url)))
const out = process.argv[2] || 'dist'
await mkdir(out, { recursive: true })
let fonts = '',
  licences = await readFile(join(dirname(require.resolve('three')), '../LICENSE'), 'utf8')
for (const [folder, family, w] of [
  ['plus-jakarta-sans', 'Plus Jakarta Sans', 'wght'],
  ['jetbrains-mono', 'JetBrains Mono', 'wght'],
  ['newsreader', 'Newsreader', 'wght'],
  ['caveat', 'Caveat', 'wght'],
]) {
  const base = dirname(
    require.resolve(
      '@fontsource' + (w === 'wght' ? '-variable' : '') + '/' + folder + '/package.json',
    ),
  )
  const encoded = await readFile(
    join(base, 'files/' + folder + '-latin-' + w + '-normal.woff2'),
    'base64',
  )
  licences += '\n' + (await readFile(join(base, 'LICENSE'), 'utf8'))
  fonts +=
    '@font-face{font-family:"' +
    family +
    '";font-style:normal;font-weight:' +
    (w === 'wght' ? '100 900' : w) +
    ';font-display:swap;src:url("data:font/woff2;base64,' +
    encoded +
    '") format("woff2")}\n'
}
const bundle = await build({
  entryPoints: ['app.js'],
  bundle: true,
  loader: { '.glb': 'binary' },
  minify: true,
  write: false,
  legalComments: 'inline',
  target: 'es2021',
})
const code = bundle.outputFiles[0].text.replaceAll('</script', '<\\/script')
const css = (
  await Promise.all(
    [
      'style.css',
      'shelf/style.css',
      'desk.css',
      'example.css',
      'flight.css',
      'doodle.css',
      'personal.css',
    ].map((file) => readFile(file, 'utf8')),
  )
).join('\n')
const html = (await readFile('page.html', 'utf8'))
  .replace('/*STYLES*/', () => css)
  .replace('/*FONTS*/', () => fonts)
  .replace('/*CODE*/', () => code)
await Promise.all(
  ['assets', 'films', 'memes', 'photos', 'fallback'].map((key) =>
    cp(key, join(out, key), { recursive: true }),
  ),
)
await writeFile(join(out, 'index.html'), html)
await writeFile(join(out, 'licenses.txt'), licences)
await cp('sources.txt', join(out, 'sources.txt'))
console.log('Built Desktop in ' + out)
