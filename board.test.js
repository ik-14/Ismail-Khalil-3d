import { drawFace } from './faces.js'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { Box3, Vector3 } from 'three'
import { boardsToCheck } from './example.js'
import { mountNote } from './notebook.js'
import { blades } from './grass.js'
import { stories, readRoute, notes } from './stories.js'
import { makeSneaker } from './sneaker.js'
import { makeShop } from './shop.js'
import { makePlan } from './plan.js'
const page = readFileSync('page.html', 'utf8')
const app = readFileSync('app.js', 'utf8')
const css = readFileSync('style.css', 'utf8')

test('All the memories, notes and the short story are reachable from the desktop', () => {
  const markup =
    page +
    Object.values(stories)
      .flatMap((s) => s.paragraphs)
      .join(' ') +
    notes
      .map((id) => {
        const slot = {
          querySelector() {
            return {}
          },
        }
        assert.ok(mountNote(slot, id, () => {}))
        assert.ok(slot.innerHTML.includes('href="#' + id + '" aria-current="page"'))
        return slot.innerHTML
      })
      .join(' ')
  const hashes = [...markup.matchAll(/<a\b[^>]*\bhref="(#[^"]+)"/g)].map((m) => m[1])
  assert.match(app, /inside\('planogram', 'Try Planogram AI'\)/)
  assert.match(app, /inside\('example', 'Try the factory example'\)/)
  for (const item of [
    'board',
    'story',
    ...notes,
    ...Object.keys(stories).filter((k) => k !== 'example'),
  ])
    assert.ok(hashes.includes('#' + item), item)
  for (const key of notes) assert.equal(readRoute('#' + key), key)
  for (const hash of hashes) assert.equal(readRoute(hash), hash.slice(1), hash)
  for (const [id, story] of Object.entries(stories)) {
    if (story.model) assert.ok(page.includes(`data-object="${id}"`), id)
    if (story.link) assert.equal(new URL(story.link[1]).protocol, 'https:')
  }
  for (const bad of ['', '#constructor', '#unknown', '#__proto__'])
    assert.equal(readRoute(bad), 'board')
})
test('Read my story opens one short note with optional links into the desktop', () => {
  const letter = page.match(/<template id="story-note">([\s\S]*?)<\/template>/)[1]
  const prose = [...letter.matchAll(/<p>(.*?)<\/p>/g)]
    .map((m) => m[1].replace(/<[^>]+>/g, ''))
    .join(' ')
  assert.ok(prose.split(/\s+/).length <= 70)
  assert.match(
    prose,
    /16.*Depop.*two pairs.*ban.*17.*choose.*high school.*dropped out.*Holland.*Barrett.*digital twin platform.*20.*AWS.*S3.*Boundry.*robotics/i,
  )
  assert.match(page, /href="#story" class="cta"[^>]*>read my story/)
  assert.equal([...page.matchAll(/class="piece /g)].length, 6)
  for (const id of ['sneakers', 'store', 'aws', 'boundry'])
    assert.ok(letter.includes('href="#' + id + '"'))
})
test('Desktop stays personal and the little stories can be read at a glance', () => {
  const text = (id) => stories[id].paragraphs.join(' ').replace(/<[^>]+>/g, '')
  for (const id of Object.keys(stories)) {
    assert.ok(text(id).split(/\s+/).length <= 40, id)
  }
  assert.match(text('sneakers'), /Air Forces.*Depop.*Discord.*bot/i)
  assert.match(text('store'), /apprenticeship.*dropping out of high school at 17.*digital twin platform.*3D.*renderer/)
  assert.match(text('aws'), /S3.*backup.*automated.*fleet/)
  assert.match(text('sf'), /left AWS.*prototyping.*robotics/)
  assert.match(text('boundry'), /AWS.*update.*robot arm.*insured/)
  assert.match(text('grass'), /grass looking perfect now.*Two weeks later/)
  const intro = page.match(/<p class="hook">(.*?)<\/p>/)[1]
  assert.match(intro, /dropped out of high school at 17.*now i’m building.*#boundry/)
  assert.doesNotMatch(intro, /south london/i)
  assert.doesNotMatch(page + JSON.stringify(stories), /3D shops/i)
  assert.doesNotMatch(
    JSON.stringify(stories) + page + readFileSync('notebook.js', 'utf8') + app,
    /million servers|letters of intent|youngest|£5,000|promoted|bankrupt|CV|mail.google.com|docs.google.com|full story/i,
  )
})
test('The homepage AWS logo opens the S3 story directly', () => {
  const intro = page.match(/<p class="hook">(.*?)<\/p>/)[1]
  assert.match(intro, /i joined <a [^>]*href="#aws"[^>]*><img src="assets\/aws\.svg" alt="AWS"[^>]*><\/a> at 20/)
  assert.match(readFileSync('assets/aws.svg', 'utf8'), /<svg\s/)
  assert.equal(readRoute('#aws'), 'aws')
})
test('Pencil, paper plane and die are part of the board', () => {
  for (const part of ['id="roll"', 'class="fly"', 'id="doodle"']) assert.ok(page.includes(part))
  assert.ok(app.includes('doodle.reset()'))
  assert.ok(app.includes('die.reset()'))
  assert.ok(page.includes('href="#story" class="cta"'))
})
test('All six surprises come up once before a repeat, including across rounds', () => {
  const bag = []
  let last = 5
  for (let round = 0; round < 10; round++) {
    const seen = new Set()
    for (let i = 0; i < 6; i++) {
      const n = drawFace(bag, last, () => ((round * 7 + i * 11) % 13) / 13)
      assert.notEqual(n, last)
      seen.add(n)
      last = n
    }
    assert.equal(seen.size, 6)
    assert.equal(bag.length, 0)
  }
})
test('The factory example uses one line and counts boards to inspect, not claims', () => {
  assert.deepEqual([30, 60, 3600, 21600].map(boardsToCheck), [83, 167, 10000, 60000])
  assert.match(stories.example.paragraphs.join(' '), /fictional.*10,000/i)
})
test('The meadow uses stable placements with pinned roots and varied heights', () => {
  const batch = blades(5500)
  assert.deepEqual(batch, blades(5500))
  assert.equal(batch.length, 6 * 5500)
  assert.ok(batch.every(Number.isFinite))
  let low = Infinity,
    high = 0
  for (let i = 0; i < batch.length; i += 6) {
    const [x, z, h, a, w, c] = batch.subarray(i, i + 6)
    assert.ok(Math.abs(x) < 1.581 && Math.abs(z) < 1.121)
    assert.ok(h > 0 && w > 0 && a >= 0 && c > 0)
    low = Math.min(h, low)
    high = Math.max(h, high)
  }
  assert.ok(high - low > 0.22)
})
test('The founder communities have inline links in the shared story copy', () => {
  for (const [chapter, label, href] of [
    ['whim', 'Redwood Founders', 'https://www.redwoodfounders.org/'],
    ['sf', 'The Bridge', 'https://www.join-thebridge.com/'],
    ['sf', 'Entrepreneurs First', 'https://www.joinef.com/'],
  ]) {
    const links = [
      ...stories[chapter].paragraphs.join(' ').matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g),
    ]
    assert.ok(
      links.some(([, url, name]) => url === href && name === label),
      label,
    )
  }
})
test('The desktop and detail dialog offer both Union LA colourways and default to Black Toe', () => {
  const buttons = [...page.matchAll(/<button\b[^>]*\bdata-colour="([^"]+)"[^>]*>/g)]
  assert.equal(buttons.length, 2)
  for (const [key, label, pressed] of [
    ['black', 'Black Toe', 'true'],
    ['blue', 'Storm Blue', 'false'],
  ]) {
    const tag = buttons.find(([, colour]) => colour === key)?.[0]
    assert.ok(tag?.includes(`aria-label="${label}"`), label)
    assert.ok(tag.includes(`aria-pressed="${pressed}"`), label)
    assert.ok(app.includes(`data-colour="${key}">${label}</button>`), 'dialog ' + label)
  }
})

test('The non-WebGL prints are distinct, transparent PNGs with a Storm Blue override', () => {
  const prints = ['sneakers', 'blue', 'store'].map((name) => {
    const file = 'fallback/' + name + '.png'
    assert.ok(css.includes(file), file)
    const image = readFileSync(file)
    assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', file)
    assert.ok(image.readUInt32BE(16) >= 400 && image.readUInt32BE(20) >= 300, file)
    assert.equal(image[25], 6, 'Expected RGBA for ' + file)
    return image
  })
  assert.ok(!prints[0].equals(prints[1]))
  assert.match(css, /\[data-colour=["']?blue["']?\][^{]*\{[^}]*fallback\/blue\.png/)
})

test('Local films, posters, story illustrations, meme photos and the rig are included', () => {
  const files = ['avatar/ismail.glb']
  for (const m of (page + app).matchAll(/(?:src|poster)="([\w/-]+\.(?:jpg|png|mp4))"/g))
    files.push(m[1])
  for (const m of app.matchAll(/\[\s*['"]([\w-]+\.(?:jpg|png))['"]\s*,/g))
    files.push('memes/' + m[1])
  for (const story of Object.values(stories)) {
    if (story.media) files.push('films/' + story.media + '.mp4', 'films/' + story.media + '.jpg')
  }
  for (const file of new Set(files)) assert.ok(statSync(file).size > 2000, file)
})

// Only the label geometry is tested here. No canvas drawing or WebGL context is required.
const drawingMethods = [
  'fillRect',
  'strokeText',
  'fillText',
  'save',
  'restore',
  'translate',
  'scale',
  'rotate',
  'arc',
  'beginPath',
  'closePath',
  'moveTo',
  'lineTo',
  'quadraticCurveTo',
  'bezierCurveTo',
  'stroke',
  'fill',
]
for (const [key, make, width] of [
  ['store', makeShop, 7.1],
  ['plan', makePlan, 7.1],
  ['Black Toe', makeSneaker, 3.6],
  ['Storm Blue', () => makeSneaker('blue'), 3.6],
]) {
  test(key + ' geometry is finite, indexed within bounds and centred', () => {
    const original = globalThis.document
    globalThis.document = {
      createElement: () => ({
        getContext: () => Object.fromEntries(drawingMethods.map((name) => [name, () => {}])),
      }),
    }
    let group
    try {
      group = make()
    } finally {
      if (original) globalThis.document = original
      else delete globalThis.document
    }
    const bounds = new Box3().setFromObject(group)
    assert.ok(bounds.getCenter(new Vector3()).length() < 0.01)
    assert.ok(Math.abs(bounds.getSize(new Vector3()).x - width) < 0.015)
    if (key === 'Black Toe' || key === 'Storm Blue') {
      assert.ok(group.name.includes(key))
      assert.equal(Boolean(group.getObjectByName('Storm blue')), key === 'Storm Blue')
      for (const label of ['Wings', 'UN/LA woven flag', 'Tongue patch']) {
        const decal = group.getObjectByName(label)
        assert.ok(decal?.material.map?.isCanvasTexture, label)
        assert.equal(decal.geometry.attributes.uv.count, decal.geometry.attributes.position.count)
      }
    }
    group.traverse((part) => {
      if (!part.isMesh) return
      const geometry = part.geometry
      for (const attribute of Object.values(geometry.attributes))
        assert.ok(attribute.array.every(Number.isFinite))
      if (geometry.index)
        assert.ok(geometry.index.array.every((i) => i < geometry.attributes.position.count))
    })
  })
}

import { snapshots } from './photos.js'
import { readdirSync } from 'node:fs'

test('The board keeps the little interactions and leaves the Whim player in its story', () => {
  assert.doesNotMatch(page, /films\/team|whim-demo-day|class="piece movie"/)
  assert.equal(stories.whim.media, 'team')
  assert.match(page, /yes, that really was my dinner\./)
  assert.match(app, /Europe\/London/)
  assert.match(app, /America\/Los_Angeles/)
  for (const filename of readdirSync('memes'))
    assert.ok(app.includes(filename) || page.includes(filename))
  assert.equal(readdirSync('memes').length, 10)
})
test('Photo tabs have a complete set of local images, without the onboarding page', () => {
  const files = Object.values(snapshots)
    .flat()
    .map((item) => item[0])
  assert.deepEqual(
    files.slice().sort(),
    readdirSync('photos')
      .map((name) => 'photos/' + name)
      .sort(),
  )
  assert.equal(files.filter((file) => file.startsWith('photos/aws-')).length, 3)
  assert.ok(!files.some((file) => /08-26|onboard/i.test(file)))
  assert.deepEqual(snapshots.sneakers.map(([path]) => path), [
    'photos/school.webp',
    'photos/barcelona-shoes.webp',
  ])
})
test('Planogram AI opens beside its story with a full editor link', () => {
  assert.equal(readRoute('#planogram'), 'planogram')
  assert.equal(readRoute('#store'), 'store')
  assert.match(app, /id === 'store' .*inside\('planogram'/)
  assert.match(app, /editor.title = 'Interactive 3D planogram'/)
  assert.match(app, /if \(isProject && !editor.hasAttribute\('src'\)\)/)
  assert.ok(app.includes("editor.src = '/planogram-app?embed=1'"))
  const { rewrites } = JSON.parse(readFileSync('vercel.json', 'utf8'))
  const routes = new Map(rewrites.map(({ source, destination }) => [source, destination]))
  const project = 'https://retail-space-planning-ai.vercel.app/'
  assert.equal(routes.get('/planogram-app'), project)
  assert.equal(routes.get('/assets/index-:file'), project + 'assets/index-:file')
  assert.ok(app.includes(project + '?embed=1'))
  assert.ok(app.includes("external(['Open standalone app', 'https://retail-space-planning-ai.vercel.app/'])"))
  assert.ok(app.includes('https://github.com/ik-14/retail-space-planning-ai'))
  assert.ok(app.includes('What goes on the shelf?'))
  assert.ok(app.includes("'Show story' : 'Expand editor'"))
  assert.match(css, /\.art \.planogram \{/)
})
