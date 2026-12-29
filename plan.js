import * as T from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export function makePlan() {
  const group = new T.Group(),
    parts = [],
    cache = new Map(),
    transform = new T.Object3D()
  const cream = '#ffedc7',
    green = '#006747',
    mint = '#48b88d',
    tomato = '#ef4c28',
    oak = '#e5a453',
    ivory = '#fffbeb',
    dark = '#19383a',
    soil = '#8e4727'
  const colors = [tomato, '#fec141', '#7cb942', '#32a4a6', '#ff86a0', '#4894db', '#f88926', mint]
  function put(shape, x, y, z, c, angle = 0, tilt = 0) {
    const g = shape.index ? shape.toNonIndexed() : shape.clone()
    transform.position.set(x, y, z)
    transform.rotation.set(0, angle, tilt)
    transform.updateMatrix()
    g.applyMatrix4(transform.matrix)
    g.deleteAttribute('uv')
    const arr = new Float32Array(g.attributes.position.count * 3),
      color = new T.Color(c)
    for (let i = 0; i < arr.length; i += 3) color.toArray(arr, i)
    g.setAttribute('color', new T.BufferAttribute(arr, 3))
    parts.push(g)
  }
  function geom(key, f) {
    if (!cache.has(key)) cache.set(key, f())
    return cache.get(key)
  }
  function box(x, y, z, w, h, d, c, r = 0, a = 0, t = 0) {
    put(
      geom([w, h, d, r].join(','), () =>
        r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
      ),
      x,
      y,
      z,
      c,
      a,
      t,
    )
  }
  function tub(x, y, z, rt, rb, h, c) {
    put(
      geom('c' + [rt, rb, h].join(','), () => new T.CylinderGeometry(rt, rb, h, 10)),
      x,
      y,
      z,
      c,
    )
  }
  // Biscuit edge and inset ceramic floor.
  box(0, -0.11, 0, 7.1, 0.2, 5.1, '#cb8550', 0.078)
  box(0, -0.035, 0, 7.08, 0.107, 5.08, '#d6ba91', 0.044)
  for (let i = -5; i <= 5; i++)
    for (let j = 0; j < 8; j++)
      box(i * 0.64, 0.024, (j - 3.5) * 0.63, 0.628, 0.044, 0.618, (i + j) % 2 ? cream : '#fff4d5')
  box(0, 0.832, -2.43, 7.04, 1.584, 0.19, '#facd8c', 0.034)
  box(0, 1.612, -2.43, 7.05, 0.105, 0.213, green, 0.025)
  for (const side of [-1, 1]) {
    box(side * 3.427, 0.767, -0.54, 0.173, 1.45, 3.832, '#efad6a', 0.035)
    box(side * 3.425, 1.486, -0.54, 0.194, 0.098, 3.846, green, 0.02)
    box(side * 3.427, 0.246, 1.917, 0.175, 0.408, 1.088, cream, 0.02)
    box(side * 3.427, 0.477, 1.917, 0.19, 0.079, 1.105, green, 0.014)
  }
  // Each bay has a coloured header, shelves and an assortment of jars, cartons and tins.
  function bay(x, z, angle, width, levels, seed, aisle = false) {
    const sn = Math.sin(angle),
      cs = Math.cos(angle),
      depth = aisle ? 0.309 : 0.41
    const X = (u, v) => x + cs * u + sn * v,
      Z = (u, v) => z - sn * u + cs * v
    const tile = (u, y, v, w, h, d, c, r = 0) => box(X(u, v), y, Z(u, v), w, h, d, c, r, angle)
    const top = 0.167 + levels * 0.405
    tile(0, top / 2, -depth * 0.44, width, top, 0.052, '#bb7645')
    tile(0, 0.112, 0, width, 0.126, depth, green, 0.014)
    for (const s of [-1, 1])
      tile(s * (width / 2 - 0.03), top / 2 + 0.043, 0, 0.056, top - 0.045, depth, cream)
    for (let j = 0; j < levels; j++) {
      const y = 0.172 + j * 0.405
      tile(0, y, 0, width, 0.047, depth + 0.028, oak)
      tile(0, y, 0.5 * depth, width, 0.063, 0.041, ivory)
      const count = Math.floor(width / 0.203),
        step = (width - 0.112) / count
      for (let i = 0; i < count; i++) {
        const u = (i - (count - 1) / 2) * step,
          v = 0.036
        const k = (Math.floor(i / 2) + seed + j * 3) % 8
        const h = 0.211 + 0.034 * (k % 4),
          bottom = y + 0.025
        if (k % 3 === 0) {
          tub(X(u, v), bottom + h * 0.415, Z(u, v), 0.084, 0.084, h * 0.83, colors[k])
          tub(X(u, v), bottom + h * 0.92, Z(u, v), 0.075, 0.075, h * 0.194, ivory)
        } else {
          tile(u, bottom + h * 0.5, v, step * 0.84, h, 0.183, colors[k])
          tile(u, bottom + h * 0.56, v + 0.094, step * 0.56, h * 0.22, 0.011, ivory)
        }
      }
    }
    if (!aisle) {
      tile(0, top, 0, width, 0.092, depth + 0.036, seed % 2 ? green : tomato, 0.014)
      for (let i = -1; i <= 1; i++) tile(i * 0.15, top + 0.049, 0.013, 0.083, 0.007, 0.116, ivory)
    }
  }
  for (let i = -1; i <= 1; i++) bay(i * 2.025, -2.096, 0, 1.995, 3, i + 2)
  for (const side of [-1, 1])
    for (let i = 0; i < 2; i++)
      bay(side * 3.112, -1.023 + i * 1.547, (-side * Math.PI) / 2, 1.514, 3, 4 + i + side)
  // Paired, waist-high gondolas. Products on top are visible in plan view.
  for (let i = -1; i <= 1; i++) {
    const x = i * 1.568,
      z = -0.164
    for (const s of [-1, 1]) bay(x + s * 0.154, z, (s * Math.PI) / 2, 1.818, 2, i + 3 + (s + 1), true)
    for (const s of [-1, 1]) {
      box(x, 0.51, z + s * 0.917, 0.666, 0.889, 0.063, green, 0.02)
      box(x, 0.706, z + s * 0.958, 0.447, 0.225, 0.034, s < 0 ? oak : tomato, 0.014)
      box(x, 0.709, z + s * 0.978, 0.262, 0.052, 0.008, ivory)
    }
  }
  // Timber checkout with a tiny register, belt, keypad and customer display.
  box(1.812, 0.409, 1.753, 1.579, 0.727, 0.726, green, 0.042)
  box(1.812, 0.783, 1.753, 1.653, 0.097, 0.812, oak, 0.035)
  box(1.812, 0.833, 1.753, 1.58, 0.045, 0.746, cream, 0.018)
  box(2.174, 0.868, 1.753, 0.739, 0.036, 0.552, dark, 0.012)
  for (let i = 0; i < 4; i++) box(1.927 + i * 0.158, 0.889, 1.753, 0.012, 0.008, 0.495, '#647475')
  box(1.383, 0.896, 1.748, 0.51, 0.101, 0.411, dark, 0.018)
  box(1.383, 1.069, 1.662, 0.095, 0.31, 0.08, dark)
  box(1.383, 1.226, 1.662, 0.534, 0.361, 0.076, dark, 0.021)
  box(1.383, 1.226, 1.705, 0.454, 0.287, 0.021, '#67d5ce')
  for (let i = 0; i < 3; i++) box(1.34, 1.308 - i * 0.074, 1.72, 0.265 - i * 0.044, 0.032, 0.012, ivory)
  for (let i = -1; i <= 1; i++)
    for (let j = 0; j < 2; j++)
      box(1.38 + i * 0.108, 0.957, 1.788 + j * 0.088, 0.079, 0.021, 0.065, i === 1 ? tomato : ivory)
  // Entrance, mat and low front wall.
  for (const s of [-1, 1]) {
    box(s * 2.146, 0.228, 2.43, 2.612, 0.369, 0.174, cream, 0.016)
    box(s * 2.146, 0.417, 2.43, 2.636, 0.086, 0.203, green, 0.015)
    box(s * 0.841, 0.465, 2.421, 0.117, 0.833, 0.163, green, 0.021)
    box(s * 0.841, 0.895, 2.421, 0.14, 0.071, 0.193, oak, 0.016)
  }
  box(0, 0.066, 2.135, 1.442, 0.039, 0.647, tomato, 0.016)
  for (let i = -3; i <= 3; i++) box(i * 0.167, 0.091, 2.135, 0.024, 0.014, 0.479, '#ffb975')
  for (let i = 0; i < 4; i++) {
    box(-1.42, 0.154 + i * 0.113, 1.797, 0.72, 0.199, 0.526, tomato, 0.018)
    box(-1.42, 0.244 + i * 0.113, 1.797, 0.788, 0.061, 0.594, cream, 0.016)
  }
  box(-1.42, 0.617, 1.797, 0.616, 0.022, 0.437, '#99371e')
  for (const side of [-1, 1]) {
    const x = side * 2.98,
      z = 1.815
    tub(x, 0.25, z, 0.282, 0.198, 0.402, tomato)
    tub(x, 0.44, z, 0.321, 0.321, 0.098, '#fa8958')
    tub(x, 0.484, z, 0.279, 0.279, 0.041, soil)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      const leaf = geom('leaf', () => new T.DodecahedronGeometry(1, 0).scale(0.14, 0.349, 0.134))
      put(
        leaf,
        x + 0.176 * Math.cos(a),
        0.715 + (i % 2) * 0.113,
        z - 0.176 * Math.sin(a),
        ['#85b549', '#5fa937', '#32814c'][i % 3],
        a,
        -0.595,
      )
    }
  }
  const geometry = mergeGeometries(parts)
  geometry.center()
  geometry.computeBoundingBox()
  const store = new T.Mesh(geometry, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }))
  store.castShadow = store.receiveShadow = true
  group.add(store)
  group.name = 'Store floor plan'
  for (const g of [...parts, ...cache.values()]) g.dispose()
  return group
}
