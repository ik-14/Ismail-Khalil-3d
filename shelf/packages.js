// Small, purpose-drawn pack designs. Coordinates are relative to the bottom centre of one facing.
const designs = {
  'bev-01': ['can', '#c23a2f', 'cola', 43],
  'bev-02': ['bottle', '#8dc5d7', 'fizz', 49, '#356c85'],
  'bev-03': ['carton', '#ec9833', 'OJ', 46],
  'bev-04': ['bottle', '#a7632d', 'tea', 50, '#65824c'],
  'bev-05': ['can', '#254636', 'Z', 45, '#c9db6e'],
  'bev-06': ['bottle', '#e6cf69', 'lemon', 46, '#527753'],
  'bev-07': ['carton', '#669980', 'coco', 43],
  'bev-08': ['case', '#b97a32', 'Brew', 28],
  'snk-01': ['bag', '#df9a2a', 'crisp', 45],
  'snk-02': ['bag', '#8e623d', 'mix', 41],
  'snk-03': ['box', '#67382c', '70%', 42],
  'snk-04': ['bag', '#ae4728', 'twist', 38],
  'snk-05': ['bag', '#c44835', 'pop!', 48],
  'snk-06': ['box', '#8d994d', 'oats', 43],
  'snk-07': ['bag', '#8b3939', 'jerky', 42],
  'snk-08': ['bag', '#ae965e', 'rice', 45],
  'sun-01': ['tube', '#ec7932', '50', 45, '#e8a52c'],
  'sun-02': ['tube', '#3397a5', 'aloe', 48, '#207778'],
  'sun-03': ['bottle', '#e8a12f', '30', 49, '#ea6729'],
  'sun-04': ['can', '#df8d90', 'lip', 31],
  'sun-05': ['tube', '#446fb8', 'kids', 43, '#f5b345'],
  'sun-06': ['bottle', '#a66b34', 'oil', 44, '#734823'],
  'hsh-01': ['roll', '#f6f4e8', 'soft', 47, '#487c88'],
  'hsh-02': ['bottle', '#689a53', 'dish', 45, '#b03528'],
  'hsh-03': ['box', '#3e5e5d', 'bags', 44],
  'hsh-04': ['spray', '#487baa', 'clean', 51],
  'hsh-05': ['box', '#b79529', 'scrub', 31],
  'hsh-06': ['tub', '#6279aa', 'pods', 34],
  'hsh-07': ['can', '#719e89', 'air', 47],
  'ice-01': ['tub', '#e5b860', 'vanilla', 31],
  'ice-02': ['tub', '#774737', 'choc', 31],
  'ice-03': ['bag', '#d86671', 'berry', 41],
  'ice-04': ['tub', '#69a88c', 'mint', 31],
  'ice-05': ['box', '#cf562e', 'lolly', 43],
  'ice-06': ['tub', '#e48928', 'mango', 31],
  'frs-01': ['sandwich', '#b17e45', 'deli', 36],
  'frs-02': ['bowl', '#be5443', 'fruit', 28],
  'frs-03': ['tub', '#5585aa', 'yogurt', 32],
  'frs-04': ['tub', '#a9893d', 'dip', 24],
  'frs-05': ['bowl', '#52934c', 'salad', 30],
}

export function packaging(id, prefix) {
  const [shape, c, text, h, accent = '#fff6df'] = designs[id]
  const gradient = (key) => 'url(#' + prefix + key + ')'
  const rect = (x, y, w, height, r, fill) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${height}" rx="${r}" fill="${fill}"/>`
  const oval = (x, y, rx, ry, fill) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`
  const line = (d, stroke, w = 1) =>
    `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}"/>`
  const path = (d, fill) => `<path d="${d}" fill="${fill}"/>`
  const label = (y, size = 9, fill = '#fff8df') =>
    `<text y="${y}" transform="rotate(-6 0 ${y})" font-family="Georgia,serif" font-size="${size}" font-weight="bold" font-style="italic" fill="${fill}" text-anchor="middle">${text}</text>`
  const shine = gradient('round')
  const silver = gradient('silver')
  const white = '#fcf6e5'
  const dots = (y, color) =>
    oval(-4, y, 4, 4, color) + oval(2, y - 1, 4, 4, color) + oval(0, y + 2, 4, 4, '#fff6c985')
  const pack = () => {
    switch (shape) {
      case 'can':
      case 'roll': {
        const roll = shape === 'roll'
        const w = roll ? 16 : id === 'sun-04' ? 7.5 : 11
        return (
          rect(-w + 1, -h, w * 2 - 2, h, 2, roll ? c : silver) +
          rect(-w, -h + 2, w * 2, h - 4, 3, c) +
          (roll
            ? rect(-w, -32, w * 2, 20, 1, accent) +
              oval(0, -h + 1, 15, 2, white) +
              oval(0, -h + 1, 4, 1, '#ab9e8b')
            : line('M-' + w + ' -10Q-3 -15 ' + w + ' -11', accent, 2)) +
          label(-h / 2 + 3, text.length < 2 ? 19 : text.length > 3 ? 8 : 10, roll ? white : accent) +
          rect(-w, -h + 2, w * 2, h - 4, 3, shine)
        )
      }
      case 'bottle':
      case 'spray': {
        const bottle = `M-10 -1Q-13 -3 -12 -10L-11 -21Q-14 ${10 - h} -5 ${8 - h}V${5 - h}H5V${8 - h}Q14 ${10 - h} 11 -21L12 -10Q13 -3 10 -1Z`
        return (
          path(bottle, c) +
          (shape === 'spray'
            ? path('M-12 -50H9V-43H4V-39H-4V-45H-9V-40H-11Z', '#d4e7eb') +
              rect(-14, -50, 5, 6, 1, '#b24635')
            : rect(-6, -h, 12, 6, 1.5, accent) + rect(-6, -h, 12, 6, 1.5, shine)) +
          rect(-11, -27, 22, 18, 2, white) +
          label(-15, text.length > 4 ? 7 : 9, '#34463b') +
          path(bottle, shine) +
          line('M-7 -29l1 -3', '#ffffff75', 2)
        )
      }
      case 'case':
        return (
          [-11, 0, 11]
            .map(
              (x) =>
                rect(x - 4, -37, 8, 11, 2, '#63472d') +
                rect(x - 4, -38, 8, 3, 1, '#d8b457') +
                rect(x - 5, -31, 10, 21, 3, '#7d4b24'),
            )
            .join('') +
          rect(-18, -h, 36, h, 1, c) +
          label(-11, 12) +
          rect(-18, -h, 36, h, 1, shine)
        )
      case 'box':
      case 'carton': {
        const carton = shape === 'carton'
        return (
          (carton ? path(`M-14 ${-h}l4 -7h20l4 7`, white) + rect(-10, -h - 8, 20, 2, 0, c) : '') +
          rect(-14, -h, 28, h, 1, c) +
          rect(10, -h, 4, h, 0, '#38210d45') +
          rect(-14, -h, 1.5, h, 0, '#ffffff67') +
          label(-h * 0.59, text.length < 3 ? 14 : 10) +
          dots(-h * 0.28, '#f6d698') +
          line('M-8 -4H6', '#fdf4dd', 1)
        )
      }
      case 'tube': {
        const tube = `M-15 ${-h}H15L10 -7Q0 -3 -10 -7Z`
        return (
          rect(-10, -7, 20, 7, 2, accent) +
          rect(-10, -7, 20, 7, 2, shine) +
          path(tube, c) +
          rect(-15, -h, 30, 3, 0.6, '#ffffff55') +
          oval(0, 13 - h, 6, 6, '#ffe89b') +
          label(-14, text.length === 2 ? 13 : 9) +
          path(tube, shine)
        )
      }
      case 'bag': {
        const bag = `M-17 ${-h}H17L14 ${6 - h}Q19 -20 15 -6L17 0H-17L-15 -6Q-19 -20 -14 ${6 - h}Z`
        return (
          path(bag, c) +
          rect(-17, -h, 34, 3, 0, '#fff8dc55') +
          rect(-17, -3, 34, 3, 0, '#fff8dc55') +
          line(`M-12 ${4 - h}l3 6m22 -6 -2 5M-13 -4l3 -5m23 5 -3 -5`, '#f6f1d359', 1.2) +
          oval(0, -h * 0.6, 13, 8, '#fff9e7') +
          label(-h * 0.6 + 3, 10, '#672f20') +
          dots(-h * 0.25, '#eab456') +
          path(bag, shine)
        )
      }
      case 'sandwich':
        return (
          path('M-17 -1V-35H-9L17 -8V-1Z', '#bf9462') +
          path('M-14 -6V-30L11 -6Z', '#ffefd4') +
          line('M-13 -6 0 -17', '#99ab5c', 6) +
          line('M-11 -6 0 -16', '#cc5743', 2) +
          rect(-9, -24, 15, 24, 1, '#e5cb9c') +
          label(-12, 8, '#574428')
        )
      case 'bowl':
        return (
          Array.from({ length: 9 }, (_, i) =>
            oval(-13 + i * 3, 8 - h - (i % 3) * 2, 4, 5, [c, '#c1b855', c, '#e69551'][i % 4]),
          ).join('') +
          path('M-18 -19H18L12 -2H-12Z', c) +
          rect(-18, -21, 36, 4, 2, white) +
          label(-7, 9) +
          rect(-17, -18, 34, 16, 6, shine)
        )
      case 'tub': {
        const tub = `M-17 ${4 - h}H17L13 -1H-13Z`
        return (
          path(tub, white) +
          rect(-18, -h, 36, 6, 2, c) +
          rect(-18, -h, 36, 6, 2, shine) +
          rect(-15, 9 - h, 30, h - 14, 3, c) +
          label(4 - h / 2, text.length > 5 ? 7.8 : 10) +
          path(tub, shine)
        )
      }
    }
  }
  return oval(1, -1, 17.5, 2.5, '#472b1a42') + pack()
}
