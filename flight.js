// Draw in board coordinates so a moved ticket is always its own runway.
export function mountFlight(board, button) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let drawing, frame, timeout
  const stop = () => {
    cancelAnimationFrame(frame)
    clearTimeout(timeout)
    drawing?.remove()
    drawing = null
    button.classList.remove('away')
  }

  const launch = () => {
    stop()
    const { left, top, width, height } = board.getBoundingClientRect()
    if (!width || !height) return
    const start = button.getBoundingClientRect()
    const x = start.left - left + start.width / 2
    const y = start.top - top + start.height / 2
    const size = Math.min(40, Math.max(27, width * 0.03))

    // Reflect the route towards the centre when a visitor rearranges the pieces.
    const mirrorX = x > width * 0.65
    const mirrorY = y < height / 2
    const point = (u, v) =>
      [(mirrorX ? 1 - u : u) * width, (mirrorY ? 1 - v : v) * height].join(' ')
    const path = `M${x} ${y}
      C${x + (mirrorX ? -1 : 1) * width * 0.2} ${y + (mirrorY ? 1 : -1) * height * 0.08}
       ${point(0.91, 0.67)} ${point(0.9, 0.35)}
      C${point(0.89, 0.09)} ${point(0.58, 0.04)} ${point(0.34, 0.23)}
      C${point(0.1, 0.42)} ${point(0.39, 0.54)} ${point(0.41, 0.38)}
      C${point(0.43, 0.22)} ${point(0.14, 0.12)} ${point(0.08, 0.4)}
      Q${point(0.02, 0.68)} ${x} ${y}`

    // A short mask reveals only the last stretch of the dashed line.
    drawing = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    drawing.setAttribute('aria-hidden', 'true')
    drawing.setAttribute('class', 'flight-path')
    drawing.setAttribute('viewBox', `0 0 ${width} ${height}`)
    drawing.innerHTML = `
      <defs>
        <mask id="air-trail" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}">
          <path d="${path}" fill="none" stroke="white" stroke-width="6"/>
        </mask>
      </defs>
      <path mask="url(#air-trail)" d="${path}" stroke="#be4b2c" stroke-width="1.9"
        stroke-dasharray="4 6" stroke-linecap="round" fill="none"/>
      <g class="origami" stroke="#8e3725" stroke-linejoin="round" stroke-width="1.2">
        <path d="M-17 -14 21 0 -16 14 -9 2Z" fill="#fffaf0"/>
        <path d="M-9 2 21 0 -5 8 -7 14Z" fill="#bf4827"/>
        <path d="M-6 5 21 0 -16 14Z" fill="#ffe0b2"/>
        <path d="M-9 2 21 0 -17 -14Z" fill="#fffaf0"/>
      </g>`
    board.append(drawing)
    const plane = drawing.querySelector('.origami')
    const route = drawing.querySelector('mask path')
    const trail = drawing.querySelector('path[mask]')
    const length = route.getTotalLength()
    function place(distance, scale, tailLength) {
      const p = route.getPointAtLength(distance)
      const q = route.getPointAtLength(Math.max(0, distance - 1))
      const angle = Math.atan2(p.y - q.y, p.x - q.x) * (180 / Math.PI)
      plane.setAttribute(
        'transform',
        `translate(${p.x} ${p.y}) rotate(${angle}) scale(${(scale * size) / 38})`,
      )
      const tail = Math.min(distance, tailLength)
      route.setAttribute('stroke-dasharray', `${tail} ${length + 1}`)
      route.setAttribute('stroke-dashoffset', String(tail - distance))
    }
    button.classList.add('away')
    if (reduced.matches) {
      // Leave a still paper plane and a short trail just above the ticket.
      place(Math.min(width * 0.16, 106), 1, 100)
      timeout = setTimeout(stop, 1500)
      return
    }
    const startTime = performance.now()
    const duration = Math.min(3700, Math.max(2700, length * 1.3))
    const tick = (now) => {
      const t = Math.max(0, (now - startTime) / duration)
      if (t >= 1) return stop()
      const distance = length * t * (0.48 + 0.52 * t * (3 - 2 * t))
      const landing = Math.min(1, (1 - t) * 8)
      const scale = Math.min(1, 0.35 + Math.min(t, 1 - t) * 9)
      place(distance, scale, Math.min(width * 0.48, 475) * landing)
      trail.setAttribute('opacity', String(0.83 * landing))
      frame = requestAnimationFrame(tick)
    }
    tick(startTime)
  }
  button.addEventListener('click', launch)
  reduced.addEventListener('change', stop)
  window.addEventListener('resize', stop)
  return stop
}
