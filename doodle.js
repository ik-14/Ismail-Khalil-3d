// Ink is kept only for this visit. Store points relative to the board so a
// redraw after rotation or resize keeps them in the same part of the desk.
export function mountDoodle(board, button, dirty) {
  const ink = document.createElement('canvas')
  const tools = document.createElement('div')
  const cursor = document.createElement('span')
  const ctx = ink.getContext('2d')
  const palette = ['#252522', '#cd3c25', '#2459bc']
  const history = []
  let colour = 0,
    active = false,
    stroke = null,
    pointer = null
  let width, height
  const pen = { x: 0.5, y: 0.5 }

  ink.id = 'doodle-canvas'
  ink.setAttribute(
    'aria-label',
    'Doodle pad. Draw with a finger or mouse. Arrow keys move the pencil, Space lifts or lowers it, and Escape finishes.',
  )
  cursor.className = 'doodle-tip'
  cursor.setAttribute('aria-hidden', 'true')
  tools.id = 'doodle-tools'
  tools.setAttribute('role', 'group')
  tools.setAttribute('aria-label', 'Doodle tools')
  tools.innerHTML =
    ['Charcoal', 'Vermilion', 'Blue']
      .map(
        (name, i) =>
          '<button type="button" style="--ink-colour:' +
          palette[i] +
          '" aria-label="' +
          name +
          ' ink" title="' +
          name +
          '"></button>',
      )
      .join('') +
    '<button type="button" aria-label="Undo last stroke" title="Undo (⌘/Ctrl Z)"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 4 3 10l6 6M4 10h10c8 0 8 10 1 10h-2"/></svg></button>' +
    '<button type="button" aria-label="Clear drawing" title="Clear drawing"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 20-6-6q-1-1 0-2L13 2q1-1 2 0l6 6q1 1 0 2L11 20H9ZM8 7l9 8M9 20h12"/></svg></button>' +
    '<button type="button">done</button>'
  const [black, red, blue, undo, clear, done] = tools.children
  const swatches = [black, red, blue]
  button.setAttribute('aria-controls', tools.id)
  board.append(ink, cursor)
  board.after(tools)

  function select(i) {
    colour = i
    cursor.style.background = palette[i]
    swatches.forEach((el, j) => el.setAttribute('aria-pressed', String(i === j)))
  }
  function update() {
    undo.disabled = clear.disabled = !history.length
  }

  // Draw only the new length of an active line. Quadratic segments sharing a
  // midpoint smooth out the corners between consecutive pointer events.
  function segment(line, index, end = false) {
    const b = line.points[index],
      a = line.points[index - 1] || b,
      c = line.points[index + 1] || b
    ctx.strokeStyle = line.ink
    ctx.lineCap = 'round'
    ctx.lineWidth = b.weight
    ctx.beginPath()
    ctx.moveTo(((a.x + b.x) * width) / 2, ((a.y + b.y) * height) / 2)
    ctx.quadraticCurveTo(
      b.x * width,
      b.y * height,
      end ? b.x * width : ((b.x + c.x) * width) / 2,
      end ? b.y * height : ((b.y + c.y) * height) / 2,
    )
    ctx.stroke()
  }
  function redraw() {
    if (!history.length && !active) {
      ink.width = ink.height = 1
      return
    }
    if (!board.clientWidth || !board.clientHeight) return
    width = board.clientWidth
    height = board.clientHeight
    const scale = Math.min(2, window.devicePixelRatio || 1)
    ink.width = Math.round(width * scale)
    ink.height = Math.round(height * scale)
    ctx.setTransform(ink.width / width, 0, 0, ink.height / height, 0, 0)
    for (const line of history) {
      line.points.forEach((_, i) => segment(line, i))
    }
  }
  new ResizeObserver(redraw).observe(board)

  function add(x, y, weight = 3.1) {
    if (!stroke) {
      stroke = { ink: palette[colour], points: [] }
      history.push(stroke)
      update()
      dirty()
    }
    const pts = stroke.points
    const prev = pts.at(-1)
    if (prev && Math.hypot((x - prev.x) * width, (y - prev.y) * height) < 0.65) return
    pts.push({ x, y, weight: prev ? 0.55 * prev.weight + 0.45 * weight : weight })
    if (prev) segment(stroke, pts.length - 2)
    else {
      ctx.fillStyle = stroke.ink
      ctx.beginPath()
      ctx.arc(x * width, y * height, weight / 2, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  function lift() {
    if (stroke) segment(stroke, stroke.points.length - 1, true)
    stroke = pointer = null
    cursor.classList.remove('down')
  }
  function draw(e) {
    if (!active || e.pointerId !== pointer) return
    const r = ink.getBoundingClientRect()
    const events = e.getCoalescedEvents?.()
    for (const p of events?.length ? events : [e]) {
      const weight =
        p.pointerType === 'pen'
          ? 1.3 + 4 * p.pressure
          : 3.3 - Math.min(1, Math.hypot(p.movementX, p.movementY) * 0.06)
      add((p.clientX - r.left) / r.width, (p.clientY - r.top) / r.height, weight)
    }
  }
  ink.onpointerdown = (e) => {
    if (!active || e.button !== 0 || !e.isPrimary) return
    e.preventDefault()
    lift()
    cursor.hidden = true
    pointer = e.pointerId
    ink.setPointerCapture(pointer)
    draw(e)
  }
  ink.onpointermove = draw
  ink.onpointerup =
    ink.onpointercancel =
    ink.onlostpointercapture =
      (e) => {
        if (e.pointerId !== pointer) return
        if (e.type === 'pointerup') draw(e)
        lift()
      }

  function movePencil() {
    cursor.hidden = false
    cursor.style.left = pen.x * 100 + '%'
    cursor.style.top = pen.y * 100 + '%'
  }
  ink.onfocus = () => {
    if (ink.matches(':focus-visible')) movePencil()
  }
  ink.onblur = () => {
    cursor.hidden = true
    if (pointer === null) lift()
  }
  ink.onkeydown = (e) => {
    if (!active || pointer !== null || e.metaKey || e.ctrlKey || e.altKey) return
    const distance = e.shiftKey ? 16 : 4
    if (e.key === ' ') {
      e.preventDefault()
      if (e.repeat) return
      if (stroke) lift()
      else {
        add(pen.x, pen.y)
        cursor.classList.add('down')
      }
    } else {
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[
        e.key
      ]
      if (!Array.isArray(step)) return
      e.preventDefault()
      pen.x = Math.max(0, Math.min(1, pen.x + (distance * step[0]) / width))
      pen.y = Math.max(0, Math.min(1, pen.y + (distance * step[1]) / height))
      if (stroke) add(pen.x, pen.y)
    }
    movePencil()
  }

  function toggle(on) {
    active = on
    board.classList.toggle('drawing', on)
    ink.tabIndex = on ? 0 : -1
    ink.setAttribute('aria-hidden', String(!on))
    tools.hidden = !on
    cursor.hidden = true
    button.setAttribute('aria-pressed', String(on))
    if (on) {
      redraw()
      const target = button.matches(':focus-visible') ? ink : swatches[colour]
      target.focus({ preventScroll: true })
    } else lift()
  }
  function stop() {
    if (!active) return
    const restore = tools.contains(document.activeElement) || ink === document.activeElement
    toggle(false)
    if (!history.length) redraw()
    if (restore) button.focus({ preventScroll: true })
  }
  function reset() {
    stop()
    history.length = 0
    select(0)
    redraw()
    update()
  }
  swatches.forEach((b, i) => {
    b.onclick = () => select(i)
  })
  clear.onclick = () => {
    lift()
    history.length = 0
    redraw()
    update()
  }
  undo.onclick = () => {
    lift()
    history.pop()
    redraw()
    update()
  }
  done.onclick = stop
  button.onclick = () => (active ? stop() : toggle(true))
  document.addEventListener('keydown', (e) => {
    if (!active || e.defaultPrevented) return
    if (e.key === 'Escape') stop()
    else if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z') undo.click()
    else return
    e.preventDefault()
  })
  toggle(false)
  reset()
  return { stop, reset }
}
