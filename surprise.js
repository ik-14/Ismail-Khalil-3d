import { basketball } from './notebook.js'
import { setPlan, twirl } from './models.js'

import { drawFace } from './faces.js'

export function mountDie(board, meadow, stopFlight) {
  const die = board.querySelector('.die')
  const status = board.querySelector('.announcement')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const bag = []
  let last = 5,
    preview,
    timer,
    layer,
    rolling
  const stop = () => {
    clearTimeout(timer)
    layer?.remove()
    if (preview) setPlan(false, false)
    preview = false
    stopFlight()
    twirl(false)
    rolling?.cancel()
    status.textContent = ''
  }
  function sticker(content, x, y, size) {
    const el = document.createElement('span')
    el.innerHTML = content
    const w = board.clientWidth * size
    Object.assign(el.style, {
      left: x * 100 + '%',
      top: y * 100 + '%',
      width: w + 'px',
      height: w + 'px',
    })
    layer.append(el)
    return el
  }
  function bounce() {
    const w = board.clientWidth,
      h = board.clientHeight
    const mk = sticker(basketball, 0.5, 0.6, Math.min(0.14, (0.11 * h) / w))
    if (reduced.matches) return
    const frames = []
    for (let i = 0; i <= 120; i++) {
      const t = i / 120
      const [a, b, height] =
        t < 0.42
          ? [0, 0.42, 0.65]
          : t < 0.71
            ? [0.42, 0.71, 0.31]
            : t < 0.91
              ? [0.71, 0.91, 0.15]
              : [0.91, 1.04, 0.065]
      const f = (t - a) / (b - a)
      const y = h * (0.91 - 4 * height * f * (1 - f) - 0.6)
      const squash = 1 - 0.14 * Math.max(0, 1 - Math.min(f, 1 - f) * 20)
      frames.push({
        transform:
          'translate(' +
          w * (t - 0.5) * 1.18 +
          'px,' +
          y +
          'px) scale(' +
          1 / squash +
          ',' +
          squash +
          ') rotate(' +
          t * 920 +
          'deg)',
      })
    }
    mk.animate(frames, { duration: 1950, fill: 'both' })
  }
  function breeze() {
    if (!reduced.matches) meadow.gust()
    const grass = board.querySelector('.meadow').getBoundingClientRect()
    const bounds = board.getBoundingClientRect()
    const x = grass.left + grass.width * 0.5 - bounds.left
    const y = grass.top + grass.height * 0.48 - bounds.top
    const dx = x > bounds.width * 0.5 ? -1 : 1
    for (let j = 0; j < 12; j++) {
      const flower = sticker(
        '<svg viewBox="0 0 32 32"><g fill="#fffef3" stroke="#d3c19c" stroke-width=".6">' +
          Array.from(
            { length: 7 },
            (_, i) =>
              '<ellipse cx="16" cy="7" rx="4.4" ry="7" transform="rotate(' +
              (i * 360) / 7 +
              ' 16 16)"/>',
          ).join('') +
          '</g><circle cx="16" cy="16" r="5" fill="#efac21"/></svg>',
        (x + grass.width * (Math.random() - 0.5) * 0.78) / bounds.width,
        (y + grass.height * (Math.random() - 0.5) * 0.38) / bounds.height,
        Math.min(0.048, (0.02 * bounds.height) / bounds.width + 0.006) + Math.random() * 0.009,
      )
      const reach = dx * bounds.width * (0.25 + Math.random() * 0.31)
      if (!reduced.matches)
        flower.animate(
          [
            { transform: 'scale(.3)', opacity: 0 },
            { opacity: 1, offset: 0.14 },
            {
              transform:
                'translate(' +
                reach * 0.36 +
                'px,-' +
                (15 + Math.random() * bounds.height * 0.1) +
                'px) rotate(130deg)',
              offset: 0.47,
            },
            {
              transform:
                'translate(' +
                reach +
                'px,' +
                (0.02 + Math.random() * 0.32) * bounds.height +
                'px) rotate(430deg)',
              opacity: 0,
            },
          ],
          { duration: 1630 + Math.random() * 420, delay: j * 45, fill: 'both' },
        )
    }
  }
  function memes() {
    board.querySelector('.pile').click()
    const src = board.querySelector('.pile .top img').getAttribute('src')
    for (let i = 0; i < 7; i++) {
      const x = (i + 0.5) / 7
      const bit = sticker(
        '<img src="' + src + '" alt="">',
        x,
        0.35 + Math.sin(i * 2) * 0.24,
        Math.min(0.12, (0.105 * board.clientHeight) / board.clientWidth),
      )
      bit.style.rotate = (Math.random() - 0.5) * 34 + 'deg'
      if (!reduced.matches)
        bit.animate(
          [
            { transform: 'translateY(-' + board.clientHeight * 0.7 + 'px) rotate(-30deg)' },
            { transform: 'translateY(' + board.clientHeight + 'px) rotate(35deg)' },
          ],
          { delay: Math.random() * 650, duration: 1570, fill: 'both', easing: 'ease-in' },
        )
    }
  }
  function roll() {
    stop()
    last = drawFace(bag, last)
    die.dataset.face = String(last)
    if (!reduced.matches)
      rolling = die.animate(
        [
          { transform: 'rotate(0deg)' },
          { transform: 'translateY(-10px) rotate(170deg)' },
          { transform: 'rotate(360deg)' },
        ],
        { duration: 370, easing: 'ease-in-out' },
      )
    layer = document.createElement('div')
    layer.className = 'surprises'
    layer.setAttribute('aria-hidden', 'true')
    board.append(layer)
    let msg
    if (last === 1) {
      board.querySelector('.fly').click()
      msg = 'Paper plane from London'
    }
    if (last === 2) {
      bounce()
      msg = 'Basketball on the loose'
    }
    if (last === 3) {
      board.querySelector('.shoe [aria-pressed="false"]').click()
      twirl(true)
      msg = 'A fresh pair of trainers'
    }
    if (last === 4) {
      memes()
      msg = 'Meme shower'
    }
    if (last === 5) {
      breeze()
      msg = 'Daisies in the grass'
    }
    if (last === 6) {
      if (board.querySelector('[data-object="store"]').classList.contains('loaded')) {
        preview = true
        setPlan(true)
        msg = 'A peek inside the shop'
      } else {
        sticker('<img src="memes/cat-at-computer.jpg" alt="">', 0.32, 0.65, 0.145)
        msg = 'A cat checking the floor plan'
      }
    }
    status.textContent = 'Rolled ' + last + '. ' + msg + '.'
    timer = setTimeout(() => {
      layer.remove()
      if (preview) setPlan(false)
      preview = false
    }, 2600)
  }
  board.querySelector('#roll').onclick = roll
  reduced.addEventListener('change', stop)
  return {
    stop,
    reset() {
      stop()
      bag.length = 0
      last = 5
      die.dataset.face = '5'
    },
  }
}
