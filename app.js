import { mountFlight } from './flight.js'
import { mountDoodle } from './doodle.js'
import { mountDie } from './surprise.js'
import { snapshots } from './photos.js'
import { mountExample } from './example.js'
import { mountNote } from './notebook.js'
import { mountMeadow } from './grass.js'
import { stories, readRoute, notes } from './stories.js'
import { mountAll, resetModels, selectColour, setPlan, cancelNextClick } from './models.js'

const one = (sel, parent = document) => parent.querySelector(sel)
const all = (sel) => [...document.querySelectorAll(sel)]
const dialog = one('dialog'),
  details = one('.details')
const board = one('.board')
const storyNote = one('#story-note').content.firstElementChild
const icon = (id) => '<svg aria-hidden="true"><use href="#' + id + '"/></svg>'
const external = ([label, href]) =>
  '<a href="' + href + '" target="_blank" rel="noopener">' + label + ' ' + icon('out') + '</a>'
const inside = (id, label) => '<a href="#' + id + '">' + label + ' ' + icon('arrow') + '</a>'
const copy = (story) => story.paragraphs.map((p) => '<p>' + p + '</p>').join('')
const title = (story) => '<div class="eyebrow">' + story.label + '</div>'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')

let borrowed,
  mark,
  previous,
  opener,
  storyLink,
  baseScroll = 0
function backLabel() {
  return history.state?.origin === 'story' ? 'my story' : 'my desk'
}
const meadow = mountMeadow(one('.meadow'), cancelNextClick)
const doodle = mountDoodle(board, one('#doodle'), dirty)
const stopFlight = mountFlight(board, one('.piece.pass .fly'))
const die = mountDie(board, meadow, stopFlight)
function restore() {
  meadow.home()
  for (const video of details.querySelectorAll('video')) {
    video.pause()
    video.removeAttribute('src')
    video.load()
  }
  if (borrowed) {
    setPlan(false, false)
    borrowed.hidden = false
    borrowed.removeAttribute('tabindex')
    borrowed.removeAttribute('aria-label')
    borrowed.removeAttribute('role')
    mark.replaceWith(borrowed)
    borrowed = null
  }
}
function stopPreviews() {
  for (const v of board.querySelectorAll('video')) {
    v.pause()
    v.closest('.screen').classList.remove('running')
  }
}
function show(where) {
  const id = where === 'planogram' ? 'store' : where
  one('.filename').textContent = {
    sneakers: 'union-la.obj',
    store: 'holland-and-barrett.obj',
    aws: 'aws.txt',
    whim: 'whim.txt',
    sf: 'lhr-to-sfo.pdf',
    boundry: 'boundry.mp4',
    ramen: 'dinner.mov',
    grass: 'grass.glsl',
    example: 'factory-example.txt',
  }[id]
  const story = stories[id]
  const watch = story.media
  const links =
    (story.link ? external(story.link) : '') +
    (id === 'store' ? inside('planogram', 'Try Planogram AI') : '') +
    (id === 'whim' ? inside('ramen', 'Watch the outtake') : '') +
    (id === 'boundry' ? inside('example', 'Try the factory example') : '') +
    (id === 'ramen' ? inside('whim', 'Whim') : '') +
    (id === 'example' ? inside('boundry', 'Boundry') : '')
  details.innerHTML =
    '<div class="art ' +
    id +
    '"></div><div class="reading">' +
    title(story) +
    '<h2 id="detail-title" tabindex="-1">' +
    story.title +
    '</h2>' +
    copy(story) +
    (links ? '<div class="links">' + links + '</div>' : '') +
    '<div class="ending"><button class="back">back to ' +
    backLabel() +
    '</button></div></div>'
  const art = one('.art', details)
  if (id === 'grass') {
    meadow.expand(art)
  } else if (id === 'example') {
    mountExample(art)
  } else if (story.model) {
    borrowed = one('[data-object="' + id + '"]')
    mark = document.createElement('span')
    mark.className = 'render'
    borrowed.replaceWith(mark)
    art.appendChild(borrowed)
    borrowed.tabIndex = 0
    borrowed.setAttribute('role', 'group')
    borrowed.setAttribute(
      'aria-label',
      'Drag or use the left and right arrow keys to turn. Home resets the view.',
    )
    if (id === 'store' && !borrowed.classList.contains('flat')) {
      art.insertAdjacentHTML(
        'beforeend',
        '<div class="views" role="group" aria-label="Illustrative shop model"><button aria-pressed="true">Shopfront</button><button aria-pressed="false">Floor plan</button></div>',
      )
      art.insertAdjacentHTML(
        'beforeend',
        '<div class="peer"><img src="memes/cat-at-computer.jpg" alt="A cat looks up from an architectural drawing"><span>peer review</span></div>',
      )
      const buttons = art.querySelectorAll('.views button')
      buttons.forEach((button, index) => {
        button.addEventListener('click', () => {
          buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)))
          setPlan(index === 1)
          art.classList.toggle('inspecting', index === 1)
        })
      })
    } else if (id !== 'sneakers' && !borrowed.classList.contains('flat'))
      art.insertAdjacentHTML('beforeend', '<small>' + icon('spin') + ' Drag to spin</small>')
  } else if (watch) {
    art.innerHTML =
      '<video controls playsinline preload="none" poster="films/' +
      watch +
      '.jpg" src="films/' +
      watch +
      '.mp4" aria-label="' +
      {
        ramen: 'Burnt ramen outtake',
        boundry: 'Boundry, insurance for physical and digital AI, silent',
        team: 'Meet the Whim team',
      }[watch] +
      '"></video>'
  } else {
    const ticket = one('.pass').cloneNode(true)
    ticket.inert = true
    ticket.removeAttribute('style')
    ticket.classList.remove('piece')
    ticket.setAttribute('aria-hidden', 'true')
    art.appendChild(ticket)
  }
  if (id === 'sneakers') {
    art.insertAdjacentHTML(
      'beforeend',
      '<div class="choose"><p>my favourite pair · Union LA × Air Jordan 1</p><div class="swatches" role="group" aria-label="Select colour"><button data-colour="black">Black Toe</button><button data-colour="blue">Storm Blue</button></div></div>',
    )
    updateSwatches()
  }
  one('.back', details).onclick = close
  if (snapshots[id]) makeTabs(id, art, where)
  if (!dialog.open) dialog.showModal()
  if (watch && id !== 'whim' && !reduced.matches) {
    const video = one('video', art)
    video.muted = true
    if (watch === 'boundry') video.loop = true
    video.play().catch(() => {})
  }
  dialog.scrollTop = details.scrollTop = 0
  one('#' + dialog.getAttribute('aria-labelledby')).focus({ preventScroll: true })
}
function route() {
  const where = readRoute(location.hash)
  if (where === previous) return
  doodle.stop()
  die.stop()
  clearTrail()
  one('#approval').hidden = true
  restore()
  stopPreviews()
  const detail = where !== 'board'
  const name = 'Ismail Khalil'
  dialog.classList.toggle('memo', where === 'story')
  dialog.classList.toggle('notebook', notes.includes(where))
  meadow.setCovered(where !== 'grass' && where !== 'board')
  if (detail) {
    dialog.setAttribute('aria-labelledby', 'detail-title')
    if (!dialog.open) {
      opener = document.activeElement
      baseScroll = scrollY
    }
    if (where === 'story' || notes.includes(where)) {
      if (where === 'story') {
        one('.filename').textContent = 'my-story.txt'
        details.replaceChildren(storyNote)
        one('.back', details).onclick = close
        document.title = 'My story — ' + name
      } else {
        one('.filename').textContent = 'notes.txt'
        document.title = mountNote(details, where, close) + ' — ' + name
      }
      if (!dialog.open) dialog.showModal()
      dialog.scrollTop = 0
      const focus = where === 'story' && storyLink ? storyLink : one('#detail-title', details)
      focus.focus({ preventScroll: true })
    } else {
      document.title =
        (where === 'planogram' ? 'Planogram AI' : stories[where].title) + ' — ' + name
      show(where)
    }
  } else {
    document.title = name + ' — Desktop'
    storyLink = null
    if (dialog.open) {
      dialog.close()
      details.replaceChildren()
      if (opener?.isConnected) opener.focus({ preventScroll: true })
      window.scrollTo(0, baseScroll)
    }
  }
  previous = where
}
function go(where, link) {
  // Keep the story one step behind any object opened from the letter.
  const fromLetter = previous === 'story'
  if (fromLetter) storyLink = link
  const replace = dialog.open && !fromLetter
  const origin = fromLetter ? 'story' : replace ? history.state?.origin : 'board'
  history[replace ? 'replaceState' : 'pushState'](
    { origin, canGoBack: replace ? history.state?.canGoBack : true },
    '',
    '#' + where,
  )
  route()
}
function close() {
  if (!dialog.open) return
  if (history.state?.canGoBack) history.back()
  else {
    history.replaceState({}, '', '#board')
    route()
  }
}
dialog.addEventListener('cancel', (e) => {
  e.preventDefault()
  close()
})
one('.close').onclick = one('.dismiss').onclick = close
dialog.addEventListener('click', (e) => {
  const b = dialog.getBoundingClientRect()
  if (
    e.target === dialog &&
    (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
  )
    close()
})
document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href^="#"]')
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return
  e.preventDefault()
  const target = readRoute(link.hash)
  if (
    dialog.open &&
    ['store', 'planogram'].includes(previous) &&
    ['store', 'planogram'].includes(target)
  ) {
    one('[data-kind="' + (target === 'store' ? 'object' : 'planogram') + '"]', details).click()
    dialog.scrollTop = 0
    return
  }
  if (target === previous) {
    if (dialog.open) {
      dialog.scrollTop = 0
      return
    }
    window.scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' })
    return
  }
  go(target, link)
})
window.addEventListener('hashchange', route)
window.addEventListener('popstate', route)

// A real photo stack. The same stills double as the trail on the empty desktop.
const photos = [
  ['sunshine.png', 'me most days', 'Sunshine and rainbows hamster'],
  ['popcat.jpg', 'it compiled?!', 'Pop Cat with mouth wide open'],
  ['banana.jpg', 'my poor ramen', 'Crying Banana Cat'],
  ['office-dog.jpg', 'first day at work', 'A husky at a computer'],
  ['tiny-laptop.jpg', 'me, locked in', 'A hamster at a tiny laptop'],
  ['polite-cat.jpg', '“quick call?”', 'Polite cat smiling'],
  ['cat-at-computer.jpg', 'peer review', 'Orange cat checking the plans'],
  ['thumbs-up.jpg', 'ship it', 'Hamster giving two thumbs up'],
  ['cheems.jpg', 'off to sf', 'Cheems floating through the sunset'],
  ['monkey.jpg', 'one more feature?', 'Thinking monkey'],
]
let photoIndex = 0
const topPhoto = one('.pile .top'),
  nextPhoto = one('.pile .next')
function deal(next, animate = true) {
  const [image, caption, alt] = photos[next]
  const leaving = topPhoto.cloneNode(true)
  if (animate && !reduced.matches) {
    leaving.setAttribute('aria-hidden', 'true')
    leaving.classList.add('leaving')
    one('.pile').append(leaving)
    const flip = leaving.animate(
      [
        { transform: 'rotate(0deg)', opacity: 1 },
        { transform: 'translate(42%,-12%) rotate(22deg)', opacity: 0.8, offset: 0.64 },
        { transform: 'translate(57%,8%) rotate(31deg)', opacity: 0 },
      ],
      { duration: 320, easing: 'ease-in-out' },
    )
    flip.finished.then(
      () => leaving.remove(),
      () => leaving.remove(),
    )
  }
  photoIndex = next
  one('img', topPhoto).src = 'memes/' + image
  one('img', topPhoto).alt = alt
  one('.caption', topPhoto).textContent = caption
  const behind = photos[(photoIndex + 1) % photos.length]
  nextPhoto.innerHTML =
    '<img src="memes/' + behind[0] + '" alt=""><span class="caption">' + behind[1] + '</span>'
  nextPhoto.setAttribute('aria-hidden', 'true')
}
deal(0, false)
one('.pile').onclick = () => {
  deal((photoIndex + 1) % photos.length)
  dirty()
}
let colorway = 'black'
function updateSwatches() {
  for (const control of all('button[data-colour]'))
    control.setAttribute('aria-pressed', String(control.dataset.colour === colorway))
  selectColour(colorway)
}
document.addEventListener('click', (e) => {
  const choice = e.target.closest('button[data-colour]')
  if (!choice) return
  colorway = choice.dataset.colour
  updateSwatches()
  dirty()
})

// The two small film cards respond to an intentional hover.
for (const link of all('.board .film')) {
  const v = one('video', link)
  let playing = false
  function preview() {
    if (reduced.matches || playing || dialog.open) return
    playing = true
    v.muted = true
    v.play()
      .then(() => {
        if (playing && !dialog.open) v.closest('.screen').classList.add('running')
      })
      .catch(() => {})
  }
  function stop() {
    if (!playing) return
    playing = false
    v.pause()
    v.closest('.screen').classList.remove('running')
    v.load()
  }
  link.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') preview()
  })
  link.addEventListener('pointerleave', stop)
  link.addEventListener('focus', () => {
    if (link.matches(':focus-visible')) preview()
  })
  link.addEventListener('blur', stop)
}
const clamp = (n, lo, hi) => Math.min(Math.max(n, lo), hi)
const mobile = matchMedia('(max-width: 820px)')
let layer = 10,
  dragging = false
function dirty() {
  one('#tidy').hidden = false
}
board.addEventListener('dragstart', (e) => e.preventDefault())
for (const piece of all('.piece')) {
  let start = null
  const handle = piece
  handle.addEventListener('pointerdown', (e) => {
    if (
      !e.isPrimary ||
      e.button !== 0 ||
      mobile.matches ||
      e.pointerType === 'touch' ||
      e.target.closest('.render,.lights,.swatches,.expand,.meadow,.fly')
    )
      return
    start = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      r: piece.getBoundingClientRect(),
      b: board.getBoundingClientRect(),
      dx: parseFloat(piece.style.getPropertyValue('--x')) || 0,
      dy: parseFloat(piece.style.getPropertyValue('--y')) || 0,
    }
  })
  handle.addEventListener('pointermove', (e) => {
    if (!start || start.id !== e.pointerId) return
    const { x, y, r, b, dx, dy } = start
    const mx = e.clientX - x,
      my = e.clientY - y
    if (!start.active && Math.hypot(mx, my) < 5) return
    if (!start.active) {
      dragging = start.active = true
      handle.setPointerCapture(e.pointerId)
      dirty()
      piece.classList.add('dragging')
      piece.style.zIndex = ++layer
    }
    piece.style.setProperty(
      '--x',
      dx + (clamp(mx, b.left - r.left, b.right - r.right) / b.width) * 100 + 'cqw',
    )
    piece.style.setProperty(
      '--y',
      dy + (clamp(my, b.top - r.top, b.bottom - r.bottom) / b.width) * 100 + 'cqw',
    )
  })
  function release(e) {
    if (!start) return
    if (start.active && e.type === 'pointerup') cancelNextClick()
    dragging = false
    start = null
    piece.classList.remove('dragging')
  }
  for (const mode of ['pointerup', 'pointercancel', 'lostpointercapture'])
    handle.addEventListener(mode, release)
  handle.addEventListener('pointerleave', (e) => {
    if (!start?.active) release(e)
  })
}
function resetDesktop() {
  die.reset()
  for (const piece of all('.piece')) piece.removeAttribute('style')
  resetModels()
  meadow.reset()
  colorway = 'black'
  updateSwatches()
  deal(0, false)
  one('#tidy').hidden = true
}
let thanks
function tidy() {
  doodle.reset()
  resetDesktop()
  const approval = one('#approval')
  approval.hidden = false
  clearTimeout(thanks)
  thanks = setTimeout(() => (approval.hidden = true), 1550)
  if (!reduced.matches)
    approval.animate(
      [
        { opacity: 0, scale: 0.75, translate: '0 14px' },
        { opacity: 1, scale: 1, translate: '0 0', offset: 0.15 },
        { opacity: 1, offset: 0.83 },
        { opacity: 0 },
      ],
      { duration: 1550, easing: 'ease-out' },
    )
}
one('#resetAll').onclick = () => {
  tidy()
  window.scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' })
}
one('#tidy').onclick = tidy
mobile.addEventListener('change', resetDesktop)
board.addEventListener('pointermove', (e) => {
  if (e.target.closest('.turning')) dirty()
})
const cities = ['london', 'san francisco']
let city = 0
const clocks = ['Europe/London', 'America/Los_Angeles'].map(
  (timeZone) =>
    new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
)
function updateTime() {
  one('time').textContent = clocks[city].format(new Date())
}
one('.time').onclick = () => {
  city = 1 - city
  one('#city').textContent = city ? 'sf' : 'london'
  one('.clock-photo span').textContent = city ? 'meanwhile in london' : 'meanwhile in sf'
  one('.clock-photo img').src = city ? 'memes/tiny-laptop.jpg' : 'memes/cheems.jpg'
  one('.time').title = 'Switch to ' + cities[1 - city] + ' time'
  updateTime()
}
updateTime()
setInterval(updateTime, 1000)

// The eyes look around the desktop. Only fast sweeps through blank space leave prints.
const eyes = one('#trail')
let trailOn = !reduced.matches,
  prevX,
  prevY,
  prevT,
  lastPrint = 0,
  travel = 0,
  picture = 1
const particles = new Set()
function clearTrail() {
  for (const p of particles) p.remove()
  particles.clear()
}
function setTrail(value) {
  trailOn = value && !reduced.matches
  if (mobile.matches || reduced.matches) {
    eyes.setAttribute('aria-label', 'Show another meme')
    eyes.title = 'Show another meme'
    eyes.removeAttribute('aria-pressed')
    clearTrail()
    return
  }
  eyes.setAttribute('aria-label', 'Meme trail')
  eyes.setAttribute('aria-pressed', String(trailOn))
  eyes.title = trailOn ? 'turn off the meme trail' : 'turn on the meme trail'
  if (!trailOn) clearTrail()
}
function trace(x, y, dx) {
  if (!trailOn || reduced.matches || particles.size >= 4) return
  const el = document.createElement('img')
  el.alt = ''
  el.draggable = false
  el.setAttribute('aria-hidden', 'true')
  el.className = 'trace'
  el.src = 'memes/' + photos[picture++ % photos.length][0]
  el.style.left = x + 'px'
  el.style.top = y + 'px'
  document.body.append(el)
  particles.add(el)
  const r = (dx > 0 ? 1 : -1) * (9 + Math.random() * 11)
  const animation = el.animate(
    [
      { opacity: 0, transform: 'translate(-50%,-50%) scale(.25) rotate(0deg)' },
      { opacity: 1, transform: 'translate(-50%,-70%) scale(1) rotate(' + r + 'deg)', offset: 0.18 },
      {
        opacity: 1,
        transform: 'translate(-50%,-65%) scale(.93) rotate(' + r + 'deg)',
        offset: 0.55,
      },
      { opacity: 0, transform: 'translate(-50%,0%) scale(.6) rotate(' + -r / 2 + 'deg)' },
    ],
    { duration: 740, easing: 'ease-out' },
  )
  const remove = () => {
    particles.delete(el)
    el.remove()
  }
  animation.finished.then(remove, remove)
}
setTrail(trailOn)
mobile.addEventListener('change', () => setTrail(trailOn))
eyes.onclick = (e) => {
  if (reduced.matches || mobile.matches) {
    deal((photoIndex + 1) % photos.length)
    one('.vibes').scrollIntoView({
      block: 'center',
      behavior: reduced.matches ? 'instant' : 'smooth',
    })
    return
  }
  setTrail(!trailOn)
  if (trailOn && !dialog.open) trace(Math.max(60, e.clientX + 34), 118, 1)
}
reduced.addEventListener('change', () => setTrail(!reduced.matches))
document.addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType !== 'mouse' || reduced.matches || dialog.open) return
    const { clientX: x, clientY: y, timeStamp: t } = e
    const r = eyes.getBoundingClientRect()
    const angle = Math.atan2(y - r.y - r.height / 2, x - r.x - r.width / 2)
    eyes.style.setProperty('--sx', Math.cos(angle) * 3.3 + 'px')
    eyes.style.setProperty('--sy', Math.sin(angle) * 3.8 + 'px')
    const dx = x - prevX,
      dy = y - prevY,
      ms = t - prevT
    prevX = x
    prevY = y
    prevT = t
    if (
      !trailOn ||
      dragging ||
      board.classList.contains('drawing') ||
      mobile.matches ||
      !ms ||
      ms > 130 ||
      e.target.closest('.menubar,.piece,.intro,footer')
    ) {
      travel = 0
      return
    }
    const dist = Math.hypot(dx, dy)
    if (dist / ms < 0.58) {
      travel = 0
      return
    }
    travel += dist
    if (travel > 88 && t - lastPrint > 83) {
      trace(x - dx, y - dy, dx)
      travel = 0
      lastPrint = t
    }
  },
  { passive: true },
)
mountAll()
route()

// Keep the same 3D scene when switching between the object and its photographs.
function makeTabs(id, art, entry) {
  const options = [
    [
      'object',
      { store: 'Shop', sneakers: 'Jordan 1', aws: 'Avatar', sf: 'Ticket', whim: 'Demo day' }[id],
    ],
  ]
  if (id === 'store') options.push(['planogram', 'Planogram AI'])
  options.push(['photos', 'Photos'])
  const original = [...art.children]
  let editor, expandEditor, setExpanded
  const album = document.createElement('div')
  album.className = 'snapshots'
  const list = snapshots[id]
  album.innerHTML =
    '<figure><img alt=""><figcaption aria-live="polite"></figcaption></figure><div><button aria-label="Previous photo">' +
    icon('arrow') +
    '</button><span></span><button aria-label="Next photo">' +
    icon('arrow') +
    '</button></div>'
  let at = 0
  function putPhoto(i) {
    at = (i + list.length) % list.length
    const [path, caption, href] = list[at]
    const image = one('img', album)
    image.alt = caption
    image.src = path
    one('figcaption', album).innerHTML = href ? external([caption, href]) : caption
    one('div span', album).textContent = at + 1 + ' / ' + list.length
    if (!reduced.matches)
      image.animate(
        [
          { opacity: 0.5, transform: 'rotate(-1deg) translateY(3px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 240, easing: 'ease-out' },
      )
  }
  const previousButton = one('button', album),
    nextButton = one('button:last-child', album)
  previousButton.onclick = () => putPhoto(at - 1)
  nextButton.onclick = () => putPhoto(at + 1)
  album.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      putPhoto(at + (e.key === 'ArrowRight' ? 1 : -1))
    }
  })
  let swipe
  album.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') swipe = e.clientX
  })
  album.addEventListener('pointerup', (e) => {
    if (swipe != null && Math.abs(swipe - e.clientX) > 45) putPhoto(swipe > e.clientX ? 1 : -1)
    swipe = null
  })
  album.addEventListener('pointercancel', () => (swipe = null))
  const choices = document.createElement('div')
  choices.className = 'choices'
  choices.setAttribute('role', 'group')
  choices.setAttribute('aria-label', 'Explore this story')
  choices.innerHTML = options
    .map(([key, name]) => '<button data-kind="' + key + '">' + name + '</button>')
    .join('')
  art.prepend(choices)
  art.append(album)
  let project
  if (id === 'store') {
    editor = document.createElement('iframe')
    editor.className = 'planogram'
    editor.title = 'Interactive 3D planogram'
    editor.referrerPolicy = 'no-referrer'
    editor.hidden = true
    expandEditor = document.createElement('button')
    expandEditor.className = 'expand-editor'
    setExpanded = (value) => {
      art.classList.toggle('expanded', value)
      expandEditor.setAttribute('aria-pressed', String(value))
      const label = value ? 'Show story' : 'Expand editor'
      expandEditor.textContent = label
      expandEditor.setAttribute('aria-label', label)
      dialog.scrollTop = 0
    }
    setExpanded(false)
    expandEditor.onclick = () => setExpanded(!art.classList.contains('expanded'))
    art.append(expandEditor, editor)
    project = document.createElement('div')
    project.className = 'reading'
    project.innerHTML =
      '<div class="eyebrow">Side project &nbsp;/&nbsp; Planogram AI</div>' +
      '<h2 id="project-title" tabindex="-1">What goes on the shelf?</h2>' +
      '<p>I built this while thinking about how AI could lay out a shop. Would you give sun cream as much shelf space in the city as you would by the sea?</p>' +
      '<p>Hover over a product to see what it is. Try adding a bay or moving a few things around.</p>' +
      '<div class="links">' +
      external(['Open standalone app', 'https://retail-space-planning-ai.vercel.app/']) +
      external(['GitHub', 'https://github.com/ik-14/retail-space-planning-ai']) +
      '</div>' +
      '<div class="ending"><button class="return-board">back to ' +
      backLabel() +
      '</button>' +
      inside('store', 'The H&amp;B story') +
      '</div>'
    one('.return-board', project).onclick = close
    details.append(project)
  }
  const pick = (kind) => {
    const base = kind === 'object'
    for (const node of original) {
      node.hidden = !base
      if (!base && node.matches('video')) node.pause()
    }
    if (borrowed) borrowed.hidden = !base
    album.hidden = kind !== 'photos'
    if (!album.hidden) putPhoto(at)
    if (project) {
      const isProject = kind === 'planogram'
      // Load the real project only on the first visit. Keep edits between tabs.
      if (!isProject && art.classList.contains('expanded')) setExpanded(false)
      expandEditor.hidden = !isProject
      editor.hidden = !isProject
      if (isProject && !editor.hasAttribute('src')) {
        // Serve the live app under the portfolio domain so mobile browsers
        // agree on the size of the canvas. Static exports have no Vercel routes.
        const direct = 'https://retail-space-planning-ai.vercel.app/?embed=1'
        if (location.protocol === 'https:') {
          editor.onload = () => {
            editor.onload = null
            if (!editor.contentDocument?.getElementById('root')) editor.src = direct
          }
          editor.src = '/planogram-app?embed=1'
        } else editor.src = direct
      }
      project.hidden = !isProject
      one('.reading', details).hidden = isProject
      dialog.setAttribute('aria-labelledby', isProject ? 'project-title' : 'detail-title')
      const key = isProject ? 'planogram' : 'store'
      if (location.hash !== '#' + key) {
        history.replaceState(history.state, '', '#' + key)
        document.title = (isProject ? 'Planogram AI' : stories.store.title) + ' — Ismail Khalil'
        previous = key
      }
      dialog.scrollTop = 0
    }
    art.dataset.view = kind
    for (const button of choices.children)
      button.setAttribute('aria-pressed', String(button.dataset.kind === kind))
    one('.filename').textContent =
      kind === 'planogram' ? 'planogram-ai' : kind === 'photos' ? 'photos / ' + id : filename
  }
  const filename = one('.filename').textContent
  for (const button of choices.children) button.onclick = () => pick(button.dataset.kind)
  pick(entry === 'planogram' ? 'planogram' : ['whim', 'sf', 'aws'].includes(id) ? 'photos' : 'object')
}
