// A small, stand-alone take on the interaction in ik-14/KeyboardControls.
// The original character position is now a short, fading path on the XZ plane.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

const halfX = 1.58,
  halfZ = 1.12,
  span = 4.52,
  rise = 0.48,
  yaw = 0.46
const sway = new T.Vector3(
  Math.sin(yaw) * Math.cos(rise),
  Math.sin(rise),
  Math.cos(yaw) * Math.cos(rise),
)
const camera = new T.OrthographicCamera(-span / 2, span / 2, span / 3, -span / 3, 0.1, 30)
camera.position.copy(sway).multiplyScalar(10)
camera.position.y += 0.16
camera.lookAt(0, 0.16, 0)
camera.updateMatrixWorld()
const ray = new T.Raycaster(),
  level = new T.Plane(new T.Vector3(0, 1, 0), -0.16)
function seeded() {
  let state = 711
  return () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296
}
export function blades(count) {
  const rand = seeded(),
    data = new Float32Array(count * 6)
  for (let i = 0; i < count; ) {
    const x = (rand() * 2 - 1) * halfX,
      z = (rand() * 2 - 1) * halfZ
    const edge = Math.hypot(
      Math.max(0, Math.abs(x) - halfX + 0.19),
      Math.max(0, Math.abs(z) - halfZ + 0.19),
    )
    if (edge > 0.18) continue
    const wave = Math.sin(6 * x + 2 * z) * Math.sin(4 * z - 3 * x)
    const height = 0.17 + rand() * 0.23 + 0.03 * wave
    data.set(
      [
        x,
        z,
        height,
        rand() * Math.PI * 2,
        0.015 + rand() * 0.016,
        0.22 + rand() * 0.67 + wave * 0.12,
      ],
      i++ * 6,
    )
  }
  return data
}
function meadowMesh(positions, uniforms) {
  const shape = new T.InstancedBufferGeometry()
  const triangle = [],
    points = []
  for (let i = 0; i <= 4; i++) {
    const v = i / 4
    points.push(-1, v, 0, 1, v, 0)
    const j = 2 * i
    if (i) triangle.push(j - 2, j - 1, j, j, j - 1, j + 1)
  }
  shape.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  shape.setIndex(triangle)
  const inter = new T.InstancedInterleavedBuffer(positions, 6, 1)
  shape.setAttribute('stem', new T.InterleavedBufferAttribute(inter, 3, 0))
  shape.setAttribute('seed', new T.InterleavedBufferAttribute(inter, 3, 3))
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms,
    vertexShader: `
      attribute vec3 stem;
      attribute vec3 seed;
      uniform float seconds;
      uniform float breeze;
      uniform vec3 trail[6];
      varying vec3 shade;
      void main(){
        float t=position.y;
        vec2 root=stem.xy;
        float theta=seed.x;
        vec2 dir=vec2(cos(theta),sin(theta));
        float bend=sin(root.x*3.7+root.y*2.0-seconds*2.2)*.61+
                   sin(root.x*6.4+root.y*3.9-seconds*3.2)*.25+
                   sin(seconds*2.6+theta)*.14;
        vec2 press=vec2(0.);
        float influence=0.;
        for(int i=0;i<6;i++){
          vec2 delta=root-trail[i].xy;
          float d=length(delta);
          float force=(1.0-smoothstep(.025,.68,d))*trail[i].z;
          if(force>influence) {
            press=force*delta/max(d,.001);
            influence=force;
          }
        }
        vec2 wind=vec2(1.,.28)*(bend+.4)*breeze;
        vec2 lean=dir*.115+wind*stem.z+.41*press;
        float width=seed.y*(1.0-t*t)*position.x;
        vec2 point=root+t*t*lean+width*vec2(-dir.y,dir.x);
        float h=t*stem.z*(1.-.56*t*influence-.12*t*min(1.,dot(wind,wind)));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(point.x,h,point.y,1.);
        vec3 tip=mix(vec3(.18,.44,.145),vec3(.84,.91,.32),seed.z);
        vec3 base=vec3(.06,.185,.075)+.085*seed.z;
        shade=mix(base,tip,pow(t,.88))*(.87+.13*dir.y+.07*position.x-.25*influence);
      }
    `,
    fragmentShader: `
      varying vec3 shade;
      void main(){gl_FragColor=vec4(shade,1.);}
    `,
  })
  const mesh = new T.Mesh(shape, material)
  mesh.frustumCulled = false
  return mesh
}

// The petals, button and stem share one draw call per daisy.
function daisy(x, z, h, size, tilt) {
  const pieces = []
  function add(geo, colour) {
    const c = new T.Color(colour),
      colors = []
    for (let i = 0; i < geo.attributes.position.count; i++) colors.push(c.r, c.g, c.b)
    geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    pieces.push(geo)
  }
  add(new T.CylinderGeometry(0.014, 0.019, h, 6).translate(0, h / 2, 0), '#698b32')
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI * 0.2
    add(
      new T.SphereGeometry(1, 7, 5)
        .scale(size * 0.32, size * 0.64, 0.022)
        .translate(0, size * 0.62, 0)
        .rotateZ(a)
        .rotateX(tilt)
        .translate(0, h, 0),
      i % 2 ? '#fffbdb' : '#ffffff',
    )
  }
  add(
    new T.SphereGeometry(size * 0.43, 10, 7).translate(0, 0, 0.03).rotateX(tilt).translate(0, h, 0),
    '#ffb21c',
  )
  const flower = new T.Mesh(
    mergeGeometries(pieces),
    new T.MeshLambertMaterial({ vertexColors: true }),
  )
  flower.position.set(x, 0, z)
  return flower
}
function makePlot(canvas, trail) {
  const gl = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
  })
  gl.setClearColor(0, 0)
  const scene = new T.Scene()
  const uniforms = { seconds: { value: 0 }, breeze: { value: 0 }, trail: { value: trail } }
  const sun = new T.DirectionalLight(0xfff3cf, 2.15)
  sun.position.set(-2, 6, 3)
  scene.add(sun, new T.HemisphereLight(0xfffdf3, 0xbdb393, 1.94))
  function slab(top, thickness, c) {
    const body = new T.Mesh(
      new RoundedBoxGeometry(halfX * 2, thickness, halfZ * 2, 3, 0.105),
      new T.MeshLambertMaterial({ color: c }),
    )
    body.position.y = top - thickness / 2
    scene.add(body)
  }
  slab(-0.033, 0.27, '#875b38')
  slab(0.012, 0.164, '#3c641d')
  const rand = seeded(),
    spots = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), new T.MeshLambertMaterial(), 98)
  for (let i = 0; i < spots.count; i++) {
    const front = i < 62,
      r = 0.008 + rand() * 0.017
    const x = front ? (rand() - 0.5) * 2.94 : halfX - 0.008,
      z = front ? halfZ - 0.008 : (rand() - 0.5) * 2.07
    spots.setMatrixAt(
      i,
      new T.Matrix4()
        .makeScale(r * 1.4, r * 0.8, r * 1.33)
        .setPosition(x, -0.17 - rand() * 0.09, z),
    )
    spots.setColorAt(i, new T.Color(i % 2 ? '#62452b' : '#b98c5b'))
  }
  scene.add(spots, meadowMesh(blades(5500), uniforms))
  const flowers = [
    daisy(-1, -0.35, 0.54, 0.142, -0.48),
    daisy(-0.6, -0.02, 0.4, 0.1, -1.05),
    daisy(0.67, -0.53, 0.59, 0.118, -0.88),
    daisy(0.97, 0.37, 0.53, 0.146, -0.48),
    daisy(-0.07, 0.74, 0.43, 0.102, -0.66),
  ]
  scene.add(...flowers)
  return {
    resize(w, h) {
      gl.setSize(w, h, false)
    },
    render(time, power) {
      uniforms.seconds.value = time
      uniforms.breeze.value = power
      for (const f of flowers) {
        const { x, z } = f.position
        let dx = 0,
          dz = 0,
          best = 0
        for (const t of trail) {
          const d = Math.max(0.001, Math.hypot(x - t.x, z - t.y))
          const weight = t.z * Math.max(0, 1 - d / 0.75)
          if (weight > best) {
            best = weight
            dx = ((x - t.x) * weight) / d
            dz = ((z - t.y) * weight) / d
          }
        }
        f.rotation.z =
          -dx * 0.98 - (0.12 + 0.32 * power * (0.45 + Math.sin(3.7 * x + 2 * z - time * 2.2)))
        f.rotation.x = dz * 0.98
      }
      gl.render(scene, camera)
    },
  }
}

// Keep the interaction on older browsers and machines without hardware graphics.
function makePrint(canvas, trail) {
  const ctx = canvas.getContext('2d'),
    data = blades(1070),
    stems = []
  for (let i = 0; i < data.length; i += 6) {
    const [x, z, h, a, w, c] = data.subarray(i, i + 6)
    const p = new T.Vector3(x, 0, z).project(camera)
    stems.push({
      x,
      z,
      left: 225 + 225 * p.x,
      top: 150 - 150 * p.y,
      h: h * 90,
      a,
      w: w * 130,
      ink: 'hsl(' + (93 - c * 17) + ' 52% ' + (27 + c * 31) + '%)',
    })
  }
  stems.sort((a, b) => a.top - b.top)
  return {
    resize(w, h) {
      canvas.width = w
      canvas.height = h
      ctx.setTransform(w / 450, 0, 0, h / 300, 0, 0)
    },
    render(time, power) {
      ctx.clearRect(0, 0, 450, 300)
      for (const s of stems) {
        const t = trail[0],
          dx = s.x - t.x,
          dz = s.z - t.y,
          d = Math.hypot(dx, dz)
        const force = t.z * Math.max(0, 1 - d / 0.69)
        const lean =
          Math.sin(s.a) * 12 +
          power * 13 * Math.sin(s.x * 4 - time * 2) +
          (dx - 0.5 * dz) * force * 108
        ctx.fillStyle = s.ink
        ctx.beginPath()
        ctx.moveTo(s.left - 1.8 * s.w, s.top + 2)
        ctx.quadraticCurveTo(
          s.left,
          s.top - s.h * 0.5,
          s.left + lean,
          s.top - s.h * (1 - 0.55 * force),
        )
        ctx.lineTo(s.left + s.w, s.top + 2)
        ctx.fill()
      }
    },
  }
}

export function mountMeadow(node, cancelClick) {
  const host = node.parentNode,
    trail = Array.from({ length: 6 }, () => new T.Vector3(0, 0, 0))
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let control,
    covered = false,
    visible = false,
    plot,
    expanded = false,
    down,
    frame = 0,
    last = 0,
    seconds = 0,
    press = false,
    fly = 0,
    wind = 0.19,
    keyX = 0,
    keyY = 0
  function active() {
    return !covered && visible && !document.hidden && node.clientWidth > 0
  }
  function draw(now) {
    frame = 0
    if (!active() || !plot) return
    const dt = Math.min(0.07, (now - last) / 1000)
    if (!reduced.matches && dt < 1 / (press || fly > 0 ? 60 : expanded ? 30 : 22) - 0.002)
      return refresh()
    last = now
    if (!reduced.matches) seconds += dt
    if (fly > 0) fly = Math.max(0, fly - dt)
    for (let i = press ? 1 : 0; i < trail.length; i++) {
      trail[i].z = reduced.matches ? 0 : Math.max(0, trail[i].z - dt * 1.85)
    }
    plot.render(seconds, reduced.matches ? 0 : wind + Math.sin(fly * 2.1) * 1.27)
    if (!reduced.matches && (wind || fly || trail.some((t) => t.z))) refresh()
  }
  function refresh() {
    if (!frame && active()) frame = requestAnimationFrame(draw)
  }
  function size() {
    if (!active()) return
    if (!plot) {
      const canvas = node.querySelector('canvas')
      try {
        plot = makePlot(canvas, trail)
      } catch {
        const backup = canvas.cloneNode()
        canvas.replaceWith(backup)
        plot = makePrint(backup, trail)
      }
    }
    const w = Math.round(node.clientWidth * Math.min(devicePixelRatio || 1, 2))
    plot.resize(w, Math.round(w / 1.5))
    refresh()
  }
  new ResizeObserver(size).observe(node)
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    size()
  }).observe(node)
  document.addEventListener('visibilitychange', size)
  reduced.addEventListener('change', () => {
    if (control) control.hidden = reduced.matches
    refresh()
  })
  function brush(x, y) {
    ray.setFromCamera({ x, y }, camera)
    const spot = ray.ray.intersectPlane(level, new T.Vector3())
    if (!spot) return
    if (Math.hypot(spot.x - trail[0].x, spot.z - trail[0].y) > 0.12) {
      for (let i = trail.length - 1; i > 0; i--) trail[i].copy(trail[i - 1])
    }
    trail[0].set(spot.x, spot.z, 1)
    press = true
    refresh()
  }
  function point(e) {
    const r = node.getBoundingClientRect()
    keyX = ((e.clientX - r.left) / r.width) * 2 - 1
    keyY = 1 - ((e.clientY - r.top) / r.height) * 2
    brush(keyX, keyY)
  }
  node.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return
    down = { x: e.clientX, y: e.clientY, id: e.pointerId }
    node.setPointerCapture(e.pointerId)
    point(e)
  })
  node.addEventListener('pointermove', (e) => {
    if (!e.isPrimary) return
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) down.drag = true
    point(e)
  })
  function relax() {
    press = false
    refresh()
  }
  node.addEventListener('pointerleave', relax)
  node.addEventListener('pointerup', (e) => {
    if (down?.drag && !expanded) cancelClick()
    down = null
    relax()
  })
  node.addEventListener('pointercancel', () => {
    down = null
    relax()
  })
  node.addEventListener('focus', () => {
    if (node.matches(':focus-visible')) brush(0, 0)
  })
  node.addEventListener('blur', relax)
  node.addEventListener('keydown', (e) => {
    if (!expanded) return
    if (e.key === 'ArrowRight') keyX += 0.115
    else if (e.key === 'ArrowLeft') keyX -= 0.115
    else if (e.key === 'ArrowUp') keyY += 0.085
    else if (e.key === 'ArrowDown') keyY -= 0.085
    else if (e.key === 'Home') keyX = keyY = 0
    else return
    e.preventDefault()
    keyX = T.MathUtils.clamp(keyX, -0.69, 0.69)
    keyY = T.MathUtils.clamp(keyY, -0.38, 0.38)
    brush(keyX, keyY)
  })
  function reset() {
    press = false
    fly = keyX = keyY = 0
    wind = 0.19
    for (const p of trail) p.z = 0
    refresh()
  }
  return {
    gust() {
      fly = 1.49
      refresh()
    },
    setCovered(v) {
      covered = v
      if (!v) size()
    },
    reset,
    home() {
      if (!expanded) return
      host.prepend(node)
      node.removeAttribute('tabindex')
      node.removeAttribute('role')
      node.removeAttribute('aria-label')
      expanded = false
      control = null
      reset()
    },
    expand(art) {
      expanded = true
      art.append(node)
      node.tabIndex = 0
      node.setAttribute('role', 'group')
      node.setAttribute(
        'aria-label',
        'Brush the grass with the pointer or arrow keys. Home returns to the centre.',
      )
      art.insertAdjacentHTML(
        'beforeend',
        `<div class="wind"><label>wind <input aria-label="Wind strength" type="range" min="0" max="100" value="19"></label><button>send a gust ↝</button></div>`,
      )
      control = art.querySelector('.wind')
      control.hidden = reduced.matches
      control.querySelector('input').oninput = (e) => {
        wind = e.target.valueAsNumber / 100
        refresh()
      }
      control.querySelector('button').onclick = () => {
        fly = 1.49
        refresh()
      }
      reset()
    },
  }
}
