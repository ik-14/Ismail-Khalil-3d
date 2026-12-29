import * as THREE from 'three'
import { makeSneaker } from './sneaker.js'
import { makePlan } from './plan.js'
import { makeShop } from './shop.js'
import { addPortrait } from './avatar.js'

const settings = {
  sneakers: { view: 3.99, height: 2.93, tilt: 0.23, angle: 0.35, roll: 0.035, make: makeSneaker },
  store: { view: 9.18, height: 6.78, tilt: 0.41, angle: -0.44, roll: 0, make: makeShop },
  aws: { view: 0.88, height: 0.85, tilt: 0.025, angle: -0.04, roll: 0 },
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const pointerOK = matchMedia('(hover:hover) and (pointer:fine)')
const objects = new Map()
const slots = new Map()
let selectedPlan = false
let selectedColour = 'black'

export function twirl(on) {
  objects.get('sneakers')?.twirl(on)
}
export function resetModels() {
  for (const item of objects.values()) item.reset()
}
export function setPlan(enabled, smooth = true) {
  selectedPlan = Boolean(enabled)
  objects.get('store')?.switchView(selectedPlan, smooth)
}
export function selectColour(colour) {
  selectedColour = colour === 'blue' ? 'blue' : 'black'
  const node = document.querySelector('[data-object="sneakers"]')
  if (node) node.dataset.colour = selectedColour
  objects.get('sneakers')?.recolour(selectedColour)
}

// A hidden gallery slide has no usable canvas size. Wait for both a visible
// intersection and real dimensions, including after an asynchronous avatar load.
function sync(el) {
  const slot = slots.get(el)
  const visible = slot.intersects && !document.hidden && el.clientWidth > 0 && el.clientHeight > 0
  if (slot.activate) return slot.activate(visible)
  if (!visible || slot.started) return
  slot.started = true
  mount(el, slot).catch((err) => {
    el.classList.add('flat')
    console.warn('Using a static print', err)
  })
}
let observer, sizes
export function mountAll() {
  if (!observer) {
    observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        slots.get(entry.target).intersects = entry.isIntersecting
        sync(entry.target)
      }
    })
    sizes = new ResizeObserver((entries) => {
      for (const entry of entries) sync(entry.target)
    })
    document.addEventListener('visibilitychange', () => {
      for (const el of slots.keys()) sync(el)
    })
  }
  for (const el of document.querySelectorAll('.render[data-object]')) {
    if (slots.has(el) || !Object.hasOwn(settings, el.dataset.object)) continue
    slots.set(el, { intersects: false, started: false })
    if (el.dataset.object === 'sneakers') el.dataset.colour = selectedColour
    observer.observe(el)
    sizes.observe(el)
  }
}
async function mount(el, slot) {
  const id = el.dataset.object,
    config = settings[id],
    isPortrait = id === 'aws'
  const canvas = el.querySelector('canvas')
  let gl
  try {
    gl = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'low-power',
    })
  } catch {
    el.classList.add('flat')
    return
  }
  gl.setClearColor(0, 0)
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
  gl.shadowMap.enabled = !isPortrait
  gl.shadowMap.type = THREE.PCFSoftShadowMap
  const world = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.02, 80)
  camera.position.set(0, 0, 20)
  const key = new THREE.DirectionalLight(0xfff2df, isPortrait ? 1.55 : 2.18)
  key.position.set(-5, 9, 6)
  key.castShadow = !isPortrait
  const span = config.view * 0.56
  Object.assign(key.shadow.camera, {
    left: -span,
    right: span,
    bottom: -span,
    top: span,
    near: 2,
    far: 24,
  })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.bias = -0.00025
  key.shadow.normalBias = config.view * 0.0013
  const rim = new THREE.DirectionalLight(0xfff8ea, 1.19)
  rim.position.set(4, 4, -4)
  world.add(key, rim, new THREE.HemisphereLight(0xfffaf1, 0xe9e8ff, isPortrait ? 1.5 : 1.85))
  const holder = new THREE.Group()
  world.add(holder)
  let item
  const shoes = new Map()
  try {
    if (isPortrait) {
      item = addPortrait(holder)
      if (reduced.matches) item.userData.greet('idle')
      const scene = await item.userData.ready
      if (!scene) throw Error('Portrait not available')
      item.position.y = -1.425
    } else {
      item = id === 'sneakers' ? makeSneaker(selectedColour) : config.make()
      if (id === 'sneakers') shoes.set(selectedColour, item)
      holder.add(item)
    }
  } catch (e) {
    el.classList.add('flat')
    gl.dispose()
    console.warn('Static view', e)
    return
  }
  let angle = config.angle,
    tilt = config.tilt,
    hover = 0,
    target = 0,
    frame = 0,
    last = 0,
    active = false,
    lost = gl.getContext().isContextLost(),
    failed = false,
    width = 0,
    height = 0,
    gesture,
    firstWave = isPortrait,
    waveTime = 0
  function recolour(colour) {
    if (!active || id !== 'sneakers' || item === shoes.get(colour)) return
    if (!shoes.has(colour)) {
      const shoe = makeSneaker(colour)
      holder.add(shoe)
      shoes.set(colour, shoe)
    }
    item.visible = false
    item = shoes.get(colour)
    item.visible = true
    schedule()
  }
  let cutaway,
    inside = false,
    change = null
  function switchView(value, smooth = true) {
    if (!active || id !== 'store' || inside === value) return
    if (value && !cutaway) {
      cutaway = makePlan()
      cutaway.visible = false
      holder.add(cutaway)
    }
    inside = value
    const toAngle = inside ? -0.2 : config.angle,
      toTilt = inside ? 1.07 : config.tilt
    const diff = toAngle - angle
    change = {
      start: performance.now(),
      fromAngle: angle,
      delta: Math.atan2(Math.sin(diff), Math.cos(diff)),
      fromTilt: tilt,
      toTilt,
    }
    hover = target = 0
    if (!smooth || reduced.matches) {
      angle = toAngle
      tilt = toTilt
      change = null
      holder.scale.setScalar(1)
      item.visible = !inside
      cutaway.visible = inside
    }
    schedule()
  }
  let spinStart
  function twirl(on) {
    if (!on && spinStart == null) return
    spinStart = on && !reduced.matches ? performance.now() : null
    schedule()
  }
  function draw(now) {
    frame = 0
    if (!active || document.hidden || !el.clientWidth || !el.clientHeight || lost || failed) return
    fit()
    if (firstWave) {
      firstWave = false
      wave()
    }
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
    last = now
    hover += (target - hover) * 0.15
    if (Math.abs(target - hover) < 0.001) hover = target
    if (change) {
      const t = THREE.MathUtils.clamp((now - change.start) / 460, 0, 1)
      const f = t * t * (3 - 2 * t)
      angle = change.fromAngle + change.delta * f
      tilt = THREE.MathUtils.lerp(change.fromTilt, change.toTilt, f)
      holder.scale.setScalar(1 - 0.12 * Math.sin(Math.PI * f))
      if (t > 0.43) {
        cutaway.visible = inside
        item.visible = !inside
      }
      if (t === 1) change = null
      else schedule()
    }
    if (inside && !change) {
      const depth =
        7.14 * Math.abs(Math.sin(angle + hover)) + 5.18 * Math.abs(Math.cos(angle + hover))
      const projectedHeight = (depth * Math.sin(tilt) + 2 * Math.cos(tilt)) * 1.02
      holder.scale.setScalar(Math.min(1, (camera.top - camera.bottom) / projectedHeight))
    }
    let spin = 0
    if (spinStart != null) {
      const t = THREE.MathUtils.clamp((now - spinStart) / 1090, 0, 1)
      if (t === 1 || reduced.matches) spinStart = null
      else {
        spin = 2 * Math.PI * t * t * (3 - 2 * t)
        schedule()
      }
    }
    holder.rotation.set(tilt, angle + hover + spin, config.roll, 'XYZ')
    if (isPortrait && !reduced.matches) {
      item.userData.update(dt)
      waveTime = Math.max(0, waveTime - dt)
    }
    try {
      gl.render(world, camera)
      if (gl.getContext().isContextLost()) return
      el.classList.remove('flat')
      el.classList.add('loaded')
    } catch (error) {
      if (gl.getContext().isContextLost()) return
      failed = true
      sync(el)
      el.classList.add('flat')
      gl.dispose()
      console.warn('Using a static print', error)
      return
    }
    if (target !== hover || (waveTime > 0 && !reduced.matches)) schedule()
  }
  function schedule() {
    if (active && !frame) frame = requestAnimationFrame(draw)
  }
  function fit() {
    const w = el.clientWidth,
      h = el.clientHeight
    if (w === width && h === height) return
    width = w
    height = h
    const span = Math.max(config.view, (config.height * w) / h) * 0.5
    gl.setSize(w, h, false)
    Object.assign(camera, {
      left: -span,
      right: span,
      top: (span * h) / w,
      bottom: (-span * h) / w,
    })
    camera.updateProjectionMatrix()
  }
  function wave() {
    if (!active || !isPortrait || reduced.matches) return
    item.userData.greet('wave')
    waveTime = 4.8
    schedule()
  }
  if (isPortrait) {
    document.addEventListener(
      'pointermove',
      (event) => {
        if (!active || gesture || reduced.matches || !pointerOK.matches || el.closest('dialog'))
          return
        const rect = el.getBoundingClientRect()
        target = THREE.MathUtils.clamp((event.clientX - rect.x - rect.width / 2) / 540, -0.6, 0.6)
        schedule()
      },
      { passive: true },
    )
  }
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault()
    lost = true
    sync(el)
    el.classList.add('flat')
  })
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false
    width = height = 0
    sync(el)
  })
  el.addEventListener('pointerenter', () => {
    if (reduced.matches || !pointerOK.matches || gesture || change) return
    target = id === 'store' ? 0.17 : -0.19
    wave()
    schedule()
  })
  el.addEventListener('pointerleave', () => {
    if (!gesture?.moved) gesture = null
    target = 0
    schedule()
  })
  el.addEventListener('pointerdown', (e) => {
    if (!active || !e.isPrimary || e.button !== 0 || change) return
    gesture = { x: e.clientX, y: e.clientY, angle: angle + hover, tilt, pointer: e.pointerId }
  })
  el.addEventListener('pointermove', (e) => {
    if (!gesture || e.pointerId !== gesture.pointer) return
    const dx = e.clientX - gesture.x,
      dy = e.clientY - gesture.y
    if (!gesture.moved && Math.hypot(dx, dy) < 5) return
    if (!gesture.moved) {
      el.setPointerCapture(e.pointerId)
      el.classList.add('turning')
      gesture.moved = true
    }
    hover = target = 0
    angle = gesture.angle + (dx / el.clientWidth) * 5.1
    tilt = THREE.MathUtils.clamp(
      gesture.tilt + (dy / el.clientHeight) * 0.7,
      isPortrait ? -0.12 : inside ? 0.59 : -0.32,
      isPortrait ? 0.13 : inside ? 1.56 : 0.85,
    )
    schedule()
  })
  function release(e) {
    if (!gesture || e.pointerId !== gesture.pointer) return
    if (gesture.moved && e.type === 'pointerup') cancelNextClick()
    el.classList.remove('turning')
    gesture = null
  }
  el.addEventListener('pointerup', release)
  el.addEventListener('pointercancel', release)
  el.addEventListener('lostpointercapture', release)
  const reset = () => {
    angle = inside ? -0.2 : config.angle
    tilt = inside ? 1.07 : config.tilt
    hover = target = 0
    schedule()
  }
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Home') reset()
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      target = hover = 0
      angle += e.key === 'ArrowLeft' ? -0.28 : 0.28
      schedule()
    } else return
    e.preventDefault()
  })
  objects.set(id, { reset, switchView, recolour, twirl })
  slot.activate = (visible) => {
    active = visible && !lost && !failed
    if (!active) {
      if (frame) cancelAnimationFrame(frame)
      frame = 0
      gesture = null
      hover = target = 0
      el.classList.remove('loaded', 'turning')
      return
    }
    // Preferences may have changed while this slide was hidden or unavailable.
    if (id === 'store') switchView(selectedPlan, false)
    if (id === 'sneakers') recolour(selectedColour)
    schedule()
  }
  sync(el)
}

// Consume only the click generated by the release that ended a drag.
export function cancelNextClick() {
  const stop = (e) => {
    e.preventDefault()
    e.stopImmediatePropagation()
  }
  document.addEventListener('click', stop, { capture: true, once: true })
  setTimeout(() => document.removeEventListener('click', stop, true), 0)
}
