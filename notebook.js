import { notes } from './stories.js'

export const basketball = `<svg viewBox="0 0 124 124" aria-hidden="true">
      <defs><radialGradient id="leather" cx=".27" cy=".22" r=".86"><stop stop-color="#ffb44c"/><stop offset=".58" stop-color="#e5782e"/><stop offset="1" stop-color="#ad411f"/></radialGradient>
      <pattern id="pebble" width="5" height="4.5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="#713510"/><circle cx="3.5" cy="3.1" r=".9" fill="#713510"/></pattern></defs>
      <g transform="rotate(-22 62 62)" stroke="#3c2b1e" stroke-width="3.1" fill="none">
        <circle cx="62" cy="62" r="58" fill="url(#leather)"/><circle cx="62" cy="62" r="57.8" fill="url(#pebble)" opacity=".32"/>
        <path d="M61 4C39 26 38 94 61 120M4 63C26 44 96 43 120 63M16 27C53 39 21 87 14 94M92 13C38 38 70 97 94 110"/>
      </g>
    </svg>`

const pages = {
  notes: {
    tab: 'things i believe',
    title: 'Things I believe',
    body: `<ul>
      <li>More websites should let you <a href="#grass">play with stuff</a>.</li>
      <li>It’s worth asking. A stranger on Discord helped me write <a href="#sneakers">my first bot</a>.</li>
      <li>The <a href="#sneakers">Union LA Jordan 1</a> is the best Jordan ever made.</li>
    </ul>`,
  },
  home: {
    tab: 'home',
    title: 'A bit about home',
    body: `<p>I grew up in South London. Both my parents are Moroccan.</p>
    <p>Dad sold clothes in Brixton Market. I sold Lucozade at school to pay for <a href="#sneakers">trainers to flip</a>.</p>`,
  },
  basketball: {
    tab: 'basketball',
    title: 'Basketball & climbing',
    body: `<button class="dribble" aria-label="Bounce the basketball" title="Give it a bounce">
    ${basketball}</button>
    <p>Until I was 16, it was basketball. These days you’re more likely to find me halfway up a climbing wall.</p>`,
  },
}
export function mountNote(el, id, close) {
  const page = pages[id]
  el.innerHTML = `<nav class="pages" aria-label="Notebook">${notes
    .map(
      (key) =>
        '<a href="#' +
        key +
        '"' +
        (id === key ? ' aria-current="page"' : '') +
        '>' +
        pages[key].tab +
        '</a>',
    )
    .join('')}</nav>
    <div class="reading notepage"><h2 id="detail-title" tabindex="-1">${page.title}</h2>${page.body}
    <div class="ending"><button class="back">← back</button><span class="hand">Ismail</span></div></div>`
  el.querySelector('.back').onclick = close
  const ball = el.querySelector('.dribble')
  if (ball)
    ball.onclick = () => {
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches
      const graphic = ball.querySelector('svg')
      if (still) {
        graphic.style.rotate = graphic.style.rotate ? '' : '60deg'
        return
      }
      // A short fall with two successively lower rebounds.
      graphic.getAnimations().forEach((a) => a.cancel())
      const frames = []
      for (let i = 0; i <= 60; i++) {
        const t = i / 60
        const [start, end, h] = t < 0.6 ? [0, 0.6, 48] : t < 0.88 ? [0.6, 0.88, 13] : [0.88, 1, 3]
        const p = (t - start) / (end - start)
        const y = 4 * p * (p - 1) * h
        const squeeze = 1 - 0.09 * Math.max(0, 1 - Math.abs(t - 0.6) / 0.035)
        frames.push({
          transform:
            'translateY(' +
            y +
            'px) scale(' +
            1 / squeeze +
            ',' +
            squeeze +
            ') rotate(' +
            t * 360 +
            'deg)',
        })
      }
      graphic.animate(frames, { duration: 910 })
    }
  return page.title
}
