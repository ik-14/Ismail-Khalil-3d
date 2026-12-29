import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// All dimensions are in the same left-facing last, including the applique patterns.
export function makeSneaker(colorway = 'black') {
  const blue = colorway === 'blue'
  const shoe = new T.Group(),
    parts = new Map()
  shoe.name = 'Union LA · ' + (blue ? 'Storm Blue' : 'Black Toe')
  function finish(name, color, roughness = 0.82, metalness = 0) {
    const m = new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide })
    m.name = name
    parts.set(m, [])
    return m
  }

  const sole = finish('Sail rubber', 0xffefce)
  const welt = finish('Inset channel', 0xb79e76)
  const hide = finish('Tumbled white leather', 0xfaf8f5, 0.69)
  const black = finish('Black cotton', 0x191922)
  const dark = finish('Ink', 0x090912)
  const foam = finish('Tongue', blue ? 0xfff3d5 : 0x181a24)
  const red = finish('Varsity red', 0xd41e30, 0.57)
  const royal = finish('Storm blue', 0x1e4493, 0.6)
  const grey = finish('Wolf grey', blue ? 0x302f35 : 0x9c9b9f)
  const trim = finish('Raw leather edges', 0xc88c38)
  const seamBlue = finish('Union thread', blue ? 0xffbf36 : 0x2353c0)
  const stitch = finish('Topstitch', blue ? 0x4564a8 : 0x37343a)
  const sand = finish('Cotton laces', 0xffedc8)
  const collar = blue ? red : hide,
    front = blue ? royal : black,
    heel = blue ? royal : red
  const V = (x, y, z) => new T.Vector3(x, y, z)
  const { sin, cos, PI, sqrt, abs, pow, max, min } = Math
  const { lerp, smoothstep, clamp } = T.MathUtils
  const half = PI / 2
  const sides = [-1, 1]
  const push = (m, g) => parts.get(m).push(g)
  const bead = new T.SphereGeometry(1, 8, 6)
  const cube = new T.BoxGeometry()
  function oval(m, p, x, y, z) {
    push(m, bead.clone().scale(x, y, z).translate(p.x, p.y, p.z))
  }
  function block(m, p, x, y, z, angle = 0) {
    push(m, cube.clone().scale(x, y, z).rotateZ(angle).translate(p.x, p.y, p.z))
  }
  function patch(m, n, k, sample) {
    const coords = [],
      indices = []
    for (let j = 0; j <= k; j++)
      for (let i = 0; i <= n; i++) {
        const p = sample(i / n, j / k)
        coords.push(p.x, p.y, p.z)
        if (i < n && j < k) {
          const a = j * (n + 1) + i,
            b = a + n + 1
          indices.push(a, a + 1, b, b, a + 1, b + 1)
        }
      }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
    g.setIndex(indices)
    g.computeVertexNormals()
    push(m, g)
    return g
  }
  function cord(m, r, p, n = p.length * 3, s = 7, closed = false) {
    const path = new T.CatmullRomCurve3(p, closed)
    push(m, new T.TubeGeometry(path, n, r, s, closed))
  }
  // Return each cut panel to the surface beneath it at the edges.
  function edge(m, pattern, depth, n = 16) {
    for (const end of [0, 1]) {
      patch(m, n, 1, (u, v) => pattern(u, end, v * depth))
      patch(m, 8, 1, (u, v) => pattern(end, u, v * depth))
    }
  }
  const path = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
  function seam(m, r, f, n) {
    for (let i = 0; i < n; i++) {
      const a = f((i + 0.12) / n),
        b = f((i + 0.78) / n)
      const arrow = b.clone().sub(a)
      const q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), arrow.clone().normalize())
      const c = a.lerp(b, 0.5)
      push(
        m,
        new T.CylinderGeometry(r, r, arrow.length(), 5, 1, true)
          .applyQuaternion(q)
          .translate(c.x, c.y, c.z),
      )
    }
  }

  const ease = (x, a, b) => smoothstep(x, a, b)
  const ell = (t) => sqrt(max(0, 1 - t * t))
  const centre = (x) => -0.025 * Math.exp(-((x - 0.18) ** 2) / 0.42)
  const wide = (x) => 0.59 + 0.046 * Math.exp(-((x + 0.79) ** 2) / 0.39) - 0.074 * ease(x, -0.56, 0.46)
  const radius = (x) => wide(x) * ell(max(0, (-x - 0.995) / 0.733, (x - 1.184) / 0.544))
  const spring = (x) =>
    0.169 * pow(max(0, (-x - 1.08) / 0.72), 2) + 0.034 * pow(max(0, (x - 1.52) / 0.28), 2)
  const base = (x) => 0.293 + 0.068 * ease(x, -0.22, 1.32) + spring(x) * 0.82
  function solePoint(u, s, h) {
    const x = -1.8 * cos(2 * PI * u),
      z = radius(x * 0.96) * 1.075
    return V(x * s, h(x), centre(x) + Math.sign(sin(2 * PI * u)) * s * z)
  }
  const lower = (d) => (x) => spring(x) + d,
    lip = (d) => (x) => base(x) + d
  function strip(mat, rows) {
    patch(mat, 116, rows.length - 1, (u, v) => solePoint(u, ...rows[Math.round(v * (rows.length - 1))]))
  }
  strip(heel, [
    [0, lower(0.035)],
    [0.98, lower(0.035)],
    [0.997, lower(0.057)],
    [1, lower(0.086)],
    [0.992, lower(0.097)],
  ])
  strip(sole, [
    [0.993, lower(0.087)],
    [1, lower(0.11)],
    [1, lip(-0.075)],
    [0.993, lip(-0.063)],
  ])
  strip(welt, [
    [0.993, lip(-0.063)],
    [0.993, lip(-0.044)],
  ])
  strip(sole, [
    [0.993, lip(-0.044)],
    [1, lip(-0.028)],
    [0.991, lip(0.009)],
    [0.976, lip(0.021)],
    [0, lip(0.019)],
  ])
  seam(sand, 0.0055, (u) => solePoint(u, 0.996, lip(-0.053)), 146)
  for (let i = 0; i < 26; i++) {
    const x = lerp(-1.679, 1.679, i / 25),
      span = radius(x * 0.96) * 1.055
    block(
      heel,
      V(x, spring(x) + 0.034, centre(x)),
      0.116,
      0.063,
      span * 2,
      Math.atan((spring(x + 0.01) - spring(x - 0.01)) / 0.02),
    )
  }

  function curve(points) {
    const xs = points.map((p) => p[0]),
      ys = points.map((p) => p[1])
    const slopes = points.map((_, i) => {
      const a = max(i - 1, 0),
        b = min(i + 1, points.length - 1)
      return (ys[b] - ys[a]) / (xs[b] - xs[a])
    })
    return (x) => {
      let i = 0
      while (i < xs.length - 2 && xs[i + 1] < x) i++
      const span = xs[i + 1] - xs[i],
        t = clamp((x - xs[i]) / span, 0, 1)
      return (
        lerp(ys[i], ys[i + 1], t * t * (3 - 2 * t)) +
        span * t * (1 - t) * ((1 - t) * slopes[i] - t * slopes[i + 1])
      )
    }
  }
  const ridge = curve([
    [-1.728, 0.49],
    [-1.61, 0.605],
    [-1.21, 0.695],
    [-0.87, 0.785],
    [-0.683, 0.866],
    [-0.42, 0.986],
    [-0.157, 1.104],
    [0.06, 1.263],
    [0.29, 1.434],
    [0.415, 1.58],
    [0.528, 1.954],
    [0.698, 2.016],
    [1.366, 1.824],
    [1.66, 1.801],
    [1.728, 1.73],
  ])
  const inner = (x) => 0.365 * ell((x - 1.087) / 0.495)
  function P(x, y, side, d = 0) {
    const t = clamp((y - base(x)) / (ridge(x) - base(x)), 0, 1)
    const w = radius(x),
      r = inner(x)
    const f = pow(t, 2.2 + 3.2 * ease(x, -0.35, 0.57))
    const z = sqrt(max(0, w * w * (1 - f) + r * r * f))
    const heel = ease(x, 1.03, 1.728),
      toe = ease(-x, 1.28, 1.728)
    const round = t * t * (0.065 * toe - 0.14 * heel) + 0.034 * sin(PI * 2 * t) * heel
    return V(
      x + round + d * (heel - toe),
      y + d * f * (1 - ease(x, 0.33, 0.69)),
      centre(x) + side * (z + d * (1 - heel - toe) * (1 - f * 0.55)),
    )
  }
  const Q = (x, v, side, d) => P(x, lerp(base(x), ridge(x), v), side, d)
  function panel(mat, f, d, n = 28, k = 7, edging = trim) {
    patch(mat, n, k, (u, v) => f(u, v, d))
    edge(edging, f, d, n)
  }
  // Paint each articulated label locally, then project it onto the leather.
  function badge(name, w, h, project, paint) {
    if (typeof document === 'undefined') return
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const c = canvas.getContext('2d')
    if (!c?.beginPath) return
    paint(c)
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    tex.anisotropy = 4
    const mat = finish(name, 0xffffff)
    mat.map = tex
    mat.alphaTest = 0.4
    const n = 24,
      k = 12,
      uv = []
    const g = patch(mat, n, k, project)
    for (let j = 0; j <= k; j++) for (let i = 0; i <= n; i++) uv.push(i / n, j / k)
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  }

  const guard = curve([
    [-1.728, 1],
    [-1.615, 1],
    [-1.41, 0.745],
    [-1.03, 0.684],
    [-0.835, 0.62],
    [-0.717, 0.364],
    [-0.59, 0.42],
    [-0.46, 0.67],
  ])
  const hookTop = curve([
    [0.157, 0.767],
    [0.175, 0.843],
    [0.253, 0.968],
    [0.373, 1.084],
    [0.395, 1.07],
    [0.414, 0.904],
    [0.465, 0.841],
    [0.579, 0.815],
    [0.807, 0.855],
    [1.26, 1.001],
    [1.728, 1.146],
  ])
  const hookBottom = curve([
    [0.157, 0.767],
    [0.18, 0.667],
    [0.245, 0.611],
    [0.34, 0.582],
    [0.497, 0.589],
    [0.85, 0.712],
    [1.276, 0.871],
    [1.728, 1.03],
  ])
  const cut = curve([
    [0.23, 1.428],
    [0.51, 1.307],
    [0.92, 1.137],
    [1.197, 1.13],
    [1.728, 1.226],
  ])
  const ankle = curve([
    [0.367, 1.61],
    [0.503, 1.54],
    [0.923, 1.247],
    [1.11, 1.136],
    [1.728, 1.233],
  ])
  const ankleTop = curve([
    [0.367, 1.61],
    [0.424, 1.72],
    [0.562, 1.904],
    [0.714, 1.874],
    [1.728, 1.488],
  ])
  const eyes = [
    [-0.663, 0.802],
    [-0.485, 0.879],
    [-0.297, 0.965],
    [-0.105, 1.033],
    [0.071, 1.143],
    [0.249, 1.264],
    [0.401, 1.342],
    [0.552, 1.633],
    [0.617, 1.775],
  ]
  const eyeLine = curve(eyes)

  for (const s of sides) {
    for (const [a, b, n] of [
      [-1.728, 0.592, 68],
      [0.592, 1.582, 38],
      [1.582, 1.728, 16],
    ]) {
      patch(hide, n, 22, (u, v) => Q(lerp(a, b, 0.5 - 0.5 * cos(PI * u)), 1 - (1 - v) ** 2, s))
    }
    const toe = (u, v, d) => {
      const x = lerp(-1.728, -0.332, u)
      return Q(x, v * guard(x), s, d)
    }
    panel(front, toe, 0.021, 47)
    cord(
      trim,
      0.007,
      path(54, (u) => toe(u, 1, 0.02)),
      60,
    )
    for (const v of [0.825, 0.917]) seam(stitch, 0.0055, (u) => toe(u, v, 0.025), 31)
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 4; j++) {
        const x = -1.48 + 0.104 * i + 0.029 * j
        const v = sqrt(1 - (0.065 + 0.114 * j) ** 2 / 0.63 ** 2)
        if (v > guard(x) + 0.064) oval(dark, Q(x, v, s, 0.003), 0.014, 0.009, 0.013)
      }
    const back = (u, v, d) => {
      const x = lerp(0.921 + 0.28 * v - 0.043 * sin(v * PI), 1.728, u)
      return P(x, lerp(base(x), hookBottom(x) + 0.045, v), s, d)
    }
    panel(heel, back, 0.029, 38)
    seam(stitch, 0.0053, (v) => back(0.06, v, 0.034), 15)
    seam(stitch, 0.0053, (u) => back(u, 0.888, 0.034), 17)
    const wing = (u, v, d) => {
      const x = lerp(0.157, 1.728, u * u)
      return P(x, lerp(hookBottom(x), hookTop(x), v), s, d)
    }
    panel(front, wing, 0.046, 82, 8)
    for (const v of [0.092, 0.914]) seam(stitch, 0.0046, (u) => wing(sqrt(u), v, 0.052), 43)
    seam(
      grey,
      0.0042,
      (v) => P(0.744 + 0.278 * v, lerp(0.346, 0.975, v), s, v > 0.59 ? 0.055 : 0.009),
      14,
    )
    const padded = (u, v, d) => {
      const x = lerp(0.222, 1.728, u)
      return P(x, lerp(cut(x), ridge(x), v), s, d)
    }
    panel(grey, padded, 0.019, 60, 14, grey)
    const cap = (u, v, d) => {
      const x = lerp(0.367, 1.728, u)
      return P(x, lerp(ankle(x), ankleTop(x), v), s, d)
    }
    panel(collar, cap, 0.044, 54, 9)
    for (const v of [0.064, 0.128, 0.89, 0.95])
      seam(blue ? black : grey, 0.004, (u) => cap(u, v, 0.049), 33)
    const belt = (u, v, d) => {
      const x = lerp(-0.706 - 0.053 * sin(PI * v), 0.39 + 0.037 * v, u)
      return P(
        x,
        lerp(
          eyeLine(x) - 0.157 + 0.105 * ease(-x, 0.5, 0.75),
          min(ridge(x) - 0.023, eyeLine(x) + 0.069),
          v,
        ),
        s,
        d,
      )
    }
    panel(front, belt, 0.046, 36, 8)
    seam(stitch, 0.005, (u) => belt(u, 0.151, 0.054), 25)
    const quarter = (u, v, d) => {
      const x = lerp(lerp(-0.339, -0.698, v), lerp(0.023, -0.238, v) - 0.067 * sin(v * PI), u)
      return P(x, lerp(base(x), lerp(0.837, 1.004, u), v), s, d)
    }
    panel(front, quarter, 0.058)
    for (const u of [0.075, 0.9, 0.967]) seam(stitch, 0.0047, (v) => quarter(u, v, 0.064), 13)

    const zig = []
    for (let i = 0; i <= 91; i++) {
      const x = lerp(0.328, 1.728, i / 91)
      zig.push(P(x, cut(x) + (i % 2 ? 0.036 : -0.032), s, 0.057))
    }
    cord(seamBlue, 0.0095, zig, 205, 6)
    for (const [x, y] of eyes) oval(dark, P(x, y, s, 0.059), 0.037, 0.034, 0.017)
  }

  const ring = (u) => Q(1.087 - 0.495 * cos(u), 1, u < PI ? 1 : -1, 0.012)
  const loop = Array.from({ length: 68 }, (_, i) => ring((i * 2 * PI) / 68))
  cord(grey, 0.058, loop, 84, 10, true)
  patch(dark, 68, 8, (u, v) => {
    const p = ring(u * 2 * PI)
    return V(lerp(p.x, 1.1, v ** 3), lerp(p.y, 0.58, v), lerp(p.z, 0, v ** 3))
  })
  cord(
    black,
    0.043,
    loop.map((p) => V(lerp(p.x, 1.08, 0.12), p.y - 0.015, p.z * 0.87)),
    82,
    8,
    true,
  )
  const tongue = (x, q, h = 0) => {
    const a = ease(x, 0.25, 0.535)
    return V(
      x - 0.105 * a + 0.048 * q * q,
      ridge(x) + 0.034 + 0.109 * a - 0.11 * q * q + h,
      centre(x) + q * 0.371,
    )
  }
  patch(foam, 42, 12, (u, v) => tongue(lerp(-0.754, 0.675 - 0.045 * (2 * v - 1) ** 2, u), 2 * v - 1))
  patch(grey, 14, 12, (u, v) =>
    tongue(lerp(0.433, 0.676 - 0.046 * (2 * v - 1) ** 2, u), 2 * v - 1, 0.01),
  )
  cord(
    grey,
    0.028,
    path(16, (u) => tongue(0.675 - 0.045 * (2 * u - 1) ** 2, 2 * u - 1)),
    26,
  )
  // Flat woven laces: progressively longer undercrosses rest against the tongue.
  function lace(m, a, b, high) {
    const L = P(...eyes[a], -1, 0.057),
      R = P(...eyes[b], 1, 0.057)
    const mid = (eyes[a][0] + eyes[b][0]) / 2
    const crown = V(
      mid - 0.065 * ease(mid, 0.28, 0.54),
      ridge(mid) + 0.092 + high + 0.082 * ease(mid, 0.25, 0.52),
      centre(mid),
    )
    if (max(a, b) === 7) crown.set(0.282 - high, 1.585 + high, centre(mid))
    const route = (p, sign) => {
      const via = p
        .clone()
        .lerp(crown, 0.44)
        .add(V(-0.021, 0.052, 0))
      if (max(a, b) < 7) return [p, via]
      const outside = p.clone().add(V(-0.075, 0.03, sign * 0.025))
      via.x = crown.x + 0.014
      via.z = centre(mid) + sign * 0.336
      return [p, outside, via]
    }
    const curve = new T.CatmullRomCurve3([...route(L, -1), crown, ...route(R, 1).reverse()])
    patch(m, 23, 10, (u, v) => {
      const p = curve.getPoint(u),
        t = curve.getTangent(u)
      const cross = V(1, 0.46 + 0.94 * ease(mid, 0.14, 0.5), 0)
      const n = t.clone().cross(cross).normalize()
      cross.copy(n).cross(t).normalize()
      return p
        .addScaledVector(cross, cos(v * 2 * PI) * 0.049)
        .addScaledVector(n, sin(v * 2 * PI) * 0.018)
    })
  }
  lace(blue ? sand : black, 0, 0, 0)
  for (let i = 0; i < 7; i++) {
    const m = i < 6 ? (blue ? sand : black) : blue ? black : sand
    lace(m, i, i + 1, 0.038)
    lace(m, i + 1, i, 0)
  }
  // labels
  badge(
    'Wings',
    600,
    300,
    (u, v) => {
      const x = 0.679 + 0.736 * u
      return P(x, 1.664 - 0.296 * u + 0.384 * (v - 0.5), 1, 0.057)
    },
    (c) => {
      const color = blue ? '#13131c' : '#565563',
        paper = blue ? '#cc2433' : '#ebe8e6'
      c.fillStyle = color
      c.strokeStyle = paper
      c.lineWidth = 3
      for (const sign of [1, -1]) {
        c.save()
        c.translate(300, 0)
        c.scale(sign, 1)
        for (let j = 0; j < 5; j++) {
          const y = 93 + j * 25,
            w = 296 - j * 32
          c.beginPath()
          c.moveTo(10, 160 + j * 22)
          c.bezierCurveTo(65, y + 40, w - 80, y + 25, w, y)
          c.quadraticCurveTo(w - 6, y + 38, w - 59, y + 44)
          c.quadraticCurveTo(95, y + 84, 12, y + 89)
          c.closePath()
          c.fill()
          c.stroke()
          for (let i = 0; i < 4 - j; i++) {
            const ax = 119 + i * 37,
              ay = y + 42 - (ax - 116) * 0.245
            c.beginPath()
            c.moveTo(ax + 29, ay - 7)
            c.quadraticCurveTo(ax + 17, ay + 18, ax - 4, ay + 25)
            c.stroke()
          }
        }
        c.restore()
      }
      c.beginPath()
      c.arc(300, 161, 149, Math.PI * 1.066, Math.PI * 1.934)
      c.lineTo(376, 144)
      c.arc(300, 161, 78, -0.23, -Math.PI + 0.23, true)
      c.closePath()
      c.fill()
      c.fillRect(170, 106, 261, 39)
      c.fillStyle = paper
      c.font = 'bold 45px Georgia,serif'
      c.textAlign = 'center'
      const text = 'AIR JORDAN'
      for (let i = 0; i < text.length; i++) {
        const a = -1.29 + (i * 2.58) / (text.length - 1)
        c.save()
        c.translate(300, 161)
        c.rotate(a)
        c.fillText(text[i], 0, -98, 32)
        c.restore()
      }
      c.fillStyle = color
      c.beginPath()
      c.arc(300, 174, 91, 0, 2 * PI)
      c.fill()
      c.stroke()
      c.beginPath()
      c.moveTo(210, 169)
      c.quadraticCurveTo(327, 212, 388, 155)
      c.moveTo(300, 83)
      c.quadraticCurveTo(255, 172, 316, 263)
      c.moveTo(236, 110)
      c.bezierCurveTo(239, 160, 351, 214, 363, 239)
      c.moveTo(353, 99)
      c.bezierCurveTo(369, 155, 240, 172, 241, 242)
      c.stroke()
      c.font = 'bold 19px Arial'
      c.fillText('TM', 459, 81)
    },
  )
  badge(
    'UN/LA woven flag',
    360,
    132,
    (u, v) => {
      const x = 0.608 + 0.289 * u
      return P(x, cut(x) + 0.048 + 0.101 * v, 1, 0.072)
    },
    (c) => {
      c.fillStyle = '#ffc02f'
      c.fillRect(0, 0, 360, 132)
      c.fillStyle = '#17151b'
      c.font = '900 91px Georgia,serif'
      c.textAlign = 'center'
      c.fillText('UN/LA', 180, 99, 311)
    },
  )
  badge(
    'Tongue patch',
    300,
    201,
    (u, v) => tongue(0.478 + 0.138 * v, (u - 0.5) * 1.02, 0.039),
    (c) => {
      c.fillStyle = blue ? '#17171d' : '#878589'
      c.fillRect(0, 0, 300, 201)
      c.fillStyle = blue ? '#f02b3f' : '#f2f0ee'
      c.font = 'italic 900 80px Arial'
      c.textAlign = 'center'
      c.fillText('NIKE', 150, 80, 230)
      c.beginPath()
      c.moveTo(61, 60)
      c.bezierCurveTo(38, 99, 42, 130, 96, 119)
      c.lineTo(277, 62)
      c.lineTo(99, 95)
      c.bezierCurveTo(66, 99, 59, 88, 61, 60)
      c.fill()
      c.font = 'bold 54px Arial'
      c.fillText('A I R', 146, 177)
    },
  )

  // One draw call per finish. Keep the pivot at the bounds center for inspection.
  for (const [mat, geos] of parts) {
    if (!geos.length) continue
    if (!mat.map) for (const g of geos) g.deleteAttribute('uv')
    const geometry = mergeGeometries(geos)
    const part = new T.Mesh(geometry, mat)
    part.name = mat.name
    part.castShadow = true
    part.receiveShadow = true
    shoe.add(part)
    for (const g of geos) g.dispose()
  }
  bead.dispose()
  cube.dispose()
  const origin = new T.Box3().setFromObject(shoe).getCenter(new T.Vector3())
  for (const child of shoe.children) child.position.sub(origin)
  shoe.updateMatrixWorld(true)
  return shoe
}
