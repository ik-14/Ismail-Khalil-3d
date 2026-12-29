import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function makeShop() {
  const shop = new T.Group()
  const mat = {},
    geo = {}
  const pi = Math.PI
  function mesh(p, g, x, y, z, c) {
    let m =
      typeof c === 'object'
        ? c
        : (mat[c] ?? (mat[c] = new T.MeshStandardMaterial({ color: c, roughness: 0.83 })))
    let o = new T.Mesh(g, m)
    o.position.set(x, y, z)
    p.add(o)
    o.castShadow = o.receiveShadow = true
    return o
  }
  function box(p, x, y, z, w, h, d, c, b = 0) {
    let key = [w, h, d, b].join('/')
    return mesh(
      p,
      geo[key] ?? (geo[key] = b ? new RoundedBoxGeometry(w, h, d, 1, b) : new T.BoxGeometry(w, h, d)),
      x,
      y,
      z,
      c,
    )
  }
  function tube(p, x, y, z, top, base, h, c, n = 20) {
    let key = ['c', top, base, h, n].join('/')
    return mesh(p, geo[key] ?? (geo[key] = new T.CylinderGeometry(top, base, h, n)), x, y, z, c)
  }
  function melon(p, x, y, z, s, c, k = 1) {
    let m = mesh(p, geo['m' + k] ?? (geo['m' + k] = new T.DodecahedronGeometry(1, k)), x, y, z, c)
    m.scale.setScalar(s)
    return m
  }
  function label(p, x, y, z, w, h, str, fg, bg, font = '900', rot = 0) {
    const c = document.createElement('canvas'),
      ctx = c.getContext('2d')
    c.width = 1024
    c.height = Math.ceil((c.width * h) / w)
    if (bg) {
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, c.width, c.height)
    }
    ctx.fillStyle = fg
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = font + ' ' + c.height * 0.87 + 'px Arial,sans-serif'

    ctx.lineWidth = c.height * 0.021
    ctx.strokeStyle = fg
    ctx.lineJoin = 'round'
    ctx.strokeText(str, c.width / 2, c.height * 0.53, c.width * 0.97)
    ctx.fillText(str, c.width / 2, c.height * 0.53, c.width * 0.97)
    const t = new T.CanvasTexture(c)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 8
    const o = mesh(
      p,
      new T.PlaneGeometry(w, h),
      x,
      y,
      z,
      new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }),
    )
    o.rotation.y = rot
    o.castShadow = false
    return o
  }
  const red = '#eb3d23',
    orange = '#ff8932',
    pink = '#ff92b0',
    honey = '#ffd048',
    white = '#fff6da',
    teal = '#087454',
    blue = '#326bbe',
    glass = '#255669'
  // London's tiniest corner shop
  box(shop, 0, 1.61, 0, 6.07, 3.2, 3.05, '#ec995c', 0.07)
  box(shop, 0, 1.43, 1.53, 6.11, 2.82, 0.19, '#ffebb7', 0.035)
  box(shop, 0, 0.18, 1.57, 6.19, 0.3, 0.28, teal, 0.028)
  box(shop, 0, 3.18, 0, 6.32, 0.28, 3.31, '#ffefbc', 0.055)
  box(shop, 0, 3.33, 0, 6.16, 0.06, 3.15, '#b77a51', 0.015)
  for (const x of [-3.03, 3.03]) box(shop, x, 3.43, 0, 0.15, 0.27, 3.18, '#ffd498', 0.026)
  for (const z of [-1.52, 1.52]) box(shop, 0, 3.43, z, 6.19, 0.27, 0.16, '#ffdc9b', 0.028)
  // Main glazed shopfront with tiny tins
  for (const x of [-1.855, 1.855]) {
    box(shop, x, 1.165, 1.63, 1.96, 1.84, 0.12, teal, 0.042)
    box(shop, x, 1.18, 1.695, 1.78, 1.63, 0.056, glass)
    for (let j = 0; j < 3; j++) {
      box(shop, x, 0.5 + j * 0.4, 1.774, 1.76, 0.065, 0.115, '#f8b24a', 0.012)
      for (let i = 0; i < 6; i++) {
        let c = [orange, honey, pink, red, white, '#69d5ac', blue][(i + j * 2 + (x < 0 ? 2 : 0)) % 7],
          h = 0.2 + (i % 3) * 0.03
        box(shop, x - 0.705 + i * 0.28, 0.54 + h / 2 + j * 0.4, 1.766, 0.193, h, 0.087, c)
        box(shop, x - 0.705 + i * 0.28, 0.54 + h * 0.6 + j * 0.4, 1.816, 0.137, h * 0.21, 0.015, white)
      }
    }
    box(shop, x, 1.174, 1.84, 0.06, 1.71, 0.045, '#fff2c6')
    box(shop, x, 0.278, 1.75, 2.11, 0.13, 0.29, '#218074', 0.02)
  }
  box(shop, 0, 1.135, 1.67, 1.49, 2.27, 0.17, teal, 0.048)
  box(shop, 0, 1.19, 1.767, 1.23, 1.86, 0.03, '#193746')
  box(shop, 0, 0.19, 1.792, 1.43, 0.25, 0.16, '#09998d', 0.014)
  box(shop, 0.52, 1, 1.85, 0.06, 0.36, 0.07, '#ffdb7a', 0.02)
  label(shop, 0, 1.34, 1.805, 0.89, 0.307, 'OPEN', '#fff1c5', '#f24422').rotation.z = -0.087
  for (let i = 0; i < 19; i++) {
    let x = (i - 9) * 0.332,
      c = i % 2 ? white : red
    box(shop, x, 2.48, 1.97, 0.332, 0.13, 1.03, c, 0.02).rotation.x = 0.42
    box(shop, x, 2.21, 2.427, 0.334, 0.261, 0.14, c, 0.056)
  }
  // fascia and hand-set sign
  box(shop, 0, 3.17, 1.69, 6.48, 1, 0.36, teal, 0.107)
  box(shop, 0, 3.17, 1.9, 6.28, 0.84, 0.085, '#02472f', 0.066)
  label(shop, 0, 3.132, 1.948, 5.36, 0.875, 'Holland & Barrett', '#fff7d5', null, '900')
  for (const x of [-2.88, 2.88]) for (const y of [2.93, 3.41]) melon(shop, x, y, 1.953, 0.04, honey, 0)
  // rooftop condenser and chimney
  box(shop, -1.8, 3.71, -0.37, 1.41, 0.72, 1.05, '#ded5c4', 0.035)
  box(shop, -1.8, 3.71, 0.16, 1.15, 0.55, 0.035, '#7b7c73')
  for (let i = 0; i < 5; i++) box(shop, -1.8, 3.49 + i * 0.103, 0.2, 1.14, 0.028, 0.06, '#c2b6a0')
  tube(shop, -1.8, 4.09, -0.37, 0.39, 0.39, 0.036, '#736f65')
  for (let i = 0; i < 3; i++)
    box(shop, -1.8, 4.12, -0.37, 0.65, 0.027, 0.076, '#bbb3a1').rotation.y = (i * pi) / 3
  for (const x of [0.47, 0.88]) {
    tube(shop, x, 3.76, -0.91, 0.119, 0.117, 0.89, '#986040')
    tube(shop, x, 4.16, -0.91, 0.166, 0.166, 0.15, '#f1b470')
  }

  // Tiled cream plinth with a warm biscuit edge
  box(shop, 0, -0.156, 0.39, 7.1, 0.265, 4.8, '#cd9760', 0.1)
  box(shop, 0, -0.064, 0.39, 7.08, 0.15, 4.79, '#ffe5b1', 0.063)
  for (let i = 0; i < 9; i++) {
    const x = (i - 4) * 0.775
    box(shop, x, 0.006, 2.24, 0.762, 0.069, 0.983, i % 2 ? '#fff1d1' : '#ffebbf', 0.021)
    box(shop, x, 0.006, -1.772, 0.762, 0.069, 0.376, '#ffecc1', 0.018)
  }
  box(shop, 0, 0.064, 2.063, 1.55, 0.056, 0.5, '#bb6441', 0.02)
  for (let i = -3; i <= 3; i++) box(shop, i * 0.18, 0.096, 2.063, 0.035, 0.008, 0.33, '#854622')
  // A pair of terracotta pots with little clipped topiaries
  for (const s of [-1, 1]) {
    const x = s * 2.888,
      z = 2.18
    tube(shop, x, 0.31, z, 0.306, 0.216, 0.526, '#c75d32', 12)
    tube(shop, x, 0.54, z, 0.336, 0.336, 0.125, '#ea7541', 12)
    tube(shop, x, 0.605, z, 0.277, 0.277, 0.021, '#693728', 12)
    tube(shop, x, 0.79, z, 0.073, 0.082, 0.441, '#7d441f', 8)
    melon(shop, x, 1.123, z, 0.43, '#599822', 1).scale.y = 0.55
    melon(shop, x + s * 0.16, 1.29, z + 0.021, 0.275, '#88b637', 0)
    melon(shop, x - s * 0.083, 1.155, z + 0.181, 0.29, '#6cab32', 0)
    melon(shop, x + s * 0.2, 0.993, z + 0.19, 0.224, '#477d30', 0)
  }
  // Clay brick returns and little brass trimmed side windows
  for (const s of [-1, 1]) {
    box(shop, s * 3.042, 0.172, 0, 0.1, 0.287, 3.04, teal, 0.015)
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 3; j++) {
        if ((i + j) % 3 === 1) continue
        box(
          shop,
          s * 3.038,
          0.53 + i * 0.432,
          -1.11 + j * 0.841 + 0.37 * (i % 2),
          0.018,
          0.135,
          0.41,
          i % 2 ? '#cd7143' : '#f9af6e',
        )
      }
    box(shop, 3.072 * s, 1.794, -0.1, 0.115, 1.536, 1.379, '#ffe299', 0.048)
    box(shop, 3.135 * s, 1.794, -0.1, 0.057, 1.368, 1.19, glass, 0.016)
    box(shop, 3.157 * s, 1.795, -0.1, 0.053, 1.372, 0.072, white)
    box(shop, 3.157 * s, 1.976, -0.1, 0.053, 0.074, 1.211, white)
    box(shop, 3.138 * s, 1.091, -0.1, 0.274, 0.161, 1.561, teal, 0.033)
    box(shop, 2.89 * s, 1.568, -1.572, 0.118, 3.107, 0.12, '#9f5039', 0.034)
    for (const y of [0.44, 2.71]) box(shop, 2.89 * s, y, -1.572, 0.16, 0.07, 0.174, '#713423', 0.012)
  }
  // Staff entrance, carriage light, pair of stockroom lights
  box(shop, 0, 0.168, -1.553, 6.037, 0.29, 0.14, teal, 0.022)
  box(shop, 0, 1.176, -1.578, 1.526, 2.318, 0.138, '#ffe7b0', 0.04)
  box(shop, 0, 1.116, -1.66, 1.323, 2.173, 0.096, teal, 0.033)
  box(shop, 0, 1.636, -1.714, 0.957, 0.663, 0.058, glass, 0.034)
  box(shop, 0, 0.543, -1.72, 0.997, 0.632, 0.044, '#065239', 0.02)
  melon(shop, -0.46, 1.032, -1.793, 0.073, honey, 1)
  box(shop, 0, 2.514, -1.635, 0.78, 0.253, 0.218, glass, 0.063)
  box(shop, 0, 2.507, -1.766, 0.58, 0.147, 0.108, white, 0.036)
  for (const x of [-1.774, 1.774]) {
    box(shop, x, 1.746, -1.568, 1.35, 1.1, 0.168, '#ffe299', 0.05)
    box(shop, x, 1.746, -1.664, 1.194, 0.957, 0.057, glass, 0.015)
    box(shop, x, 1.748, -1.7, 0.064, 0.968, 0.048, white)
    box(shop, x, 1.824, -1.7, 1.204, 0.066, 0.048, white)
    box(shop, x, 1.224, -1.665, 1.527, 0.14, 0.273, teal, 0.034)
  }
  // Bake all solid colours into one mesh and retain separate sign textures.
  const solids = [],
    labels = []
  for (const part of shop.children) {
    if (part.material.map) {
      labels.push(part)
      continue
    }
    part.updateMatrix()
    const g = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry.clone()
    g.applyMatrix4(part.matrix)
    g.deleteAttribute('uv')
    const colors = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) part.material.color.toArray(colors, i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    solids.push(g)
  }
  const whole = mergeGeometries(solids)
  whole.computeBoundingBox()
  const center = whole.boundingBox.getCenter(new T.Vector3())
  whole.translate(-center.x, -center.y, -center.z)
  const building = new T.Mesh(whole, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.83 }))
  building.castShadow = building.receiveShadow = true
  shop.clear()
  shop.add(building)
  for (const label of labels) {
    label.position.sub(center)
    shop.add(label)
  }
  for (const g of [...solids, ...Object.values(geo)]) g.dispose()
  for (const m of Object.values(mat)) m.dispose()
  shop.name = 'Holland & Barrett'
  return shop
}
