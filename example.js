// This is a hypothetical production line. Count items awaiting inspection,
// without inferring how many of them were damaged or what a claim might cost.
export function boardsToCheck(seconds) {
  return Math.round((seconds * 10000) / 3600)
}

// Short intervals are useful at the start of the scale, longer ones near the end.
const intervals = [
  30, 60, 120, 300, 600, 900, 1800, 2700, 3600, 5400, 7200, 10800, 14400, 18000, 21600,
]
function duration(seconds) {
  if (seconds < 60) return seconds + ' seconds'
  const hours = Math.floor(seconds / 3600)
  const minutes = (seconds % 3600) / 60
  return [
    hours && hours + (hours === 1 ? ' hour' : ' hours'),
    minutes && minutes + (minutes === 1 ? ' minute' : ' minutes'),
  ]
    .filter(Boolean)
    .join(' ')
}

const drawing = `
<svg viewBox="0 0 380 228" role="img" aria-label="A robot arm putting the wrong plug into a circuit board." fill="#faf6e8" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">
  <defs>
    <pattern id="factory-dots" patternUnits="userSpaceOnUse" width="3.5" height="3.5" patternTransform="rotate(25)">
      <circle cx="1" cy="1" r=".85" fill="#184d3d" stroke="none"/>
    </pattern>
    <pattern id="factory-lines" patternUnits="userSpaceOnUse" width="4.5" height="4.5" patternTransform="rotate(34)">
      <path d="M0 0V5" stroke-width="1.8"/>
    </pattern>
    <g id="factory-disc">
      <circle r="19"/>
      <circle r="14.5" fill="url(#factory-dots)" stroke-width="1.2"/>
      <circle r="9.5"/>
      <path d="M-3 -3L3 3" stroke-width="2.8"/>
      <circle r="16" fill="none" stroke-dasharray=".65 24.48" stroke-width="2"/>
    </g>
    <g id="factory-pcb" stroke-width="1.5">
      <path d="M-31 0v-5l5 -6h52l5 6v5Z" fill="#84b084"/>
      <path d="M-31 -5h62v5h-62z" fill="#225344"/>
      <path d="M-26 -3h12m3 0h6" stroke="#eee5c1" stroke-width="1.1" stroke-dasharray="1 3"/>
      <path d="M-21 -11v-7h6v7M-12 -11v-4h5v4M10 -11v-4h8v4M21 -11v-8h4v8" fill="#ede5ca"/>
      <path d="M-6 -11v-6h14v6Z"/>
    </g>
    <clipPath id="factory-crop"><path d="M13 140h354v40H13Z"/></clipPath>
  </defs>
  <!-- Cables and mounting -->
  <path d="M65 118C3 103 69 43 105 40S119 7 148 10C190 12 189 53 227 69" fill="none" stroke-width="5.5"/>
  <path d="M64 119C8 101 66 47 104 44S119 12 148 13C188 15 188 54 227 72" fill="none" stroke-width="1.5"/>
  <path d="M70 111C28 99 83 32 112 35" fill="none" stroke-width="2.5"/>
  <path d="M86 103l-20 40v8h49v-8l-9 -40z" fill="#f28c44"/>
  <path d="M69 142l14-32 14 13-10 19z" fill="url(#factory-dots)" stroke="none"/>
  <rect x="61" y="144" width="59" height="11" rx="2"/><path d="M67 149h8m32 0h8"/>
  <rect x="53" y="155" width="72" height="22" rx="2" fill="#d5dbbd"/>
  <rect x="53" y="169" width="72" height="8" fill="url(#factory-lines)"/>
  <path d="M61 162h1m55 0h1m-36 0h13" stroke-width="3"/>
  <!-- Arm -->
  <path d="M71 109 115 31l35 20-40 77Z" fill="#f57c3e"/>
  <path d="M81 113 118 39l11 6-36 75Z" fill="url(#factory-dots)" stroke="none"/>
  <path d="M89 92l21 -39 7 4-22 40Z"/>
  <path d="M99 76l8 4m2-21 5 3" stroke-width="1.4"/>
  <use href="#factory-disc" transform="translate(91 118) scale(1.08)"/>
  <path d="M126 29l17-4 92 51-12 24-100-40z" fill="#f78946"/>
  <path d="M151 38l69 38m-73 -26 56 25" stroke-width="1.4"/>
  <path d="M148 51l74 33-2 12-76-34z" fill="url(#factory-dots)" stroke="none"/>
  <path d="M172 55l25 13" stroke-width="3.8" stroke-dasharray="1 4"/>
  <use href="#factory-disc" transform="translate(134 43) scale(1.16)"/>
  <rect x="222" y="93" width="22" height="24" rx="2" fill="url(#factory-lines)"/>
  <use href="#factory-disc" transform="translate(233 87) scale(.84)"/>
  <g class="factory-pick">
    <rect x="228" y="112" width="10" height="19" fill="#cedeaf"/>
    <path d="M218 133v9l7 6m23-15v9l-7 6" fill="none" stroke-width="4"/>
    <rect x="215" y="124" width="36" height="10" rx="2" fill="#f78946"/>
    <path d="M221 129h7m10 0h7" stroke-width="1.2"/>
    <path d="M229 147v8m4-8v8m4-8v8" stroke-width="1.8"/>
    <rect x="225" y="141" width="16" height="10" rx="1.6" fill="#ea5928"/>
  </g>
  <path d="M215 154l-6 4m5-11-8-1m43 8 7 4" fill="none" stroke="#c7441d" stroke-width="2.3"/>
  <!-- Belt -->
  <path d="M52 202v17h18v-17m240 0v17h18v-17" fill="url(#factory-lines)"/>
  <path d="M41 220h39m219 0h40"/>
  <rect x="14" y="178" width="352" height="28" rx="14" fill="#285145"/>
  <rect x="17.5" y="181.5" width="345" height="21" rx="10.5"/>
  <path d="M44 186h291v12H44z" stroke="none" fill="url(#factory-dots)"/>
  <path d="M48 192h284" stroke-width="3.3" stroke-dasharray="1.8 9"/>
  <g stroke-width="1.5">
    <circle cx="29" cy="192" r="7.4"/><circle cx="351" cy="192" r="7.4"/>
    <path d="M25 192h8m-4 -4v8m318 4l7-7m-7 0l7 7"/>
  </g>
  <g clip-path="url(#factory-crop)">
    <g class="factory-line">
      ${[-40, 51, 142, 233, 324].map((x) => '<use href="#factory-pcb" x="' + x + '" y="178"/>').join('')}
    </g>
  </g>
  <!-- Annotation -->
  <g transform="rotate(-7 308 85)" fill="#ac361a" stroke="none">
    <text x="310" y="87" text-anchor="middle" style="font: 600 22px var(--hand)">wrong plug</text>
    <path d="M313 96q-9 28-69 38m9-10-10 10 12 3" stroke="#ac361a" fill="none" stroke-width="1.7"/>
  </g>
</svg>`

export function mountExample(art) {
  art.innerHTML = `<div class="factory-print">
    ${drawing}
    <div class="factory-control">
      <label for="factory-delay">Caught after <span></span></label>
      <input type="range" id="factory-delay" min="0" max="${intervals.length - 1}" step="1" value="0">
      <div class="factory-limits" aria-hidden="true"><span>30 sec</span><span>6 hrs</span></div>
      <output for="factory-delay" aria-live="polite" aria-atomic="true"></output>
    </div>
  </div>`
  const range = art.querySelector('input')
  const label = art.querySelector('label span')
  const count = art.querySelector('output')
  const pick = art.querySelector('.factory-pick')
  const line = art.querySelector('.factory-line')
  const update = () => {
    const seconds = intervals[range.valueAsNumber]
    label.textContent = duration(seconds)
    range.setAttribute('aria-valuetext', label.textContent)
    const total = boardsToCheck(seconds)
    count.innerHTML = `<b>≈ ${total.toLocaleString('en-GB')}</b> boards to check`
  }
  update()
  range.oninput = update
  range.onchange = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !pick.animate) return
    pick.animate(
      [
        { transform: 'translateY(0)' },
        { transform: 'translateY(7px)' },
        { transform: 'translateY(0)' },
      ],
      { duration: 250, easing: 'ease-in-out' },
    )
    line.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(91px)' }], {
      duration: 380,
      delay: 190,
      easing: 'ease-in-out',
    })
  }
}
