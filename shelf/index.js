import { generatePlanogram, products, shelves, storeProfiles } from './engine.js'
import { packaging } from './packages.js'

const families = {
  household: 'household goods',
  beverages: 'drinks',
  suncare: 'sun care',
  snacks: 'snacks',
  fresh: 'fresh food',
  ice_cream: 'ice cream',
}
const labels = { seaside: 'Seaside', urban: 'City', suburban: 'Suburbs' }
const byID = new Map(products.map((item) => [item.id, item]))
const ns = 'http://www.w3.org/2000/svg'
let instance = 0

// Individual facings keep their identity when the store changes, even when two
// or more of the same item appear. This lets each package slide to its new slot.
export function stock(profile) {
  const counts = new Map()
  return generatePlanogram(profile, products, shelves).flatMap((p) => {
    const product = byID.get(p.productId)
    const row = shelves.findIndex((s) => s.id === p.shelfId)
    return Array.from({ length: p.facings }, (_, i) => {
      const n = counts.get(product.id) || 0
      counts.set(product.id, n + 1)
      return { product, key: product.id + '-' + n, row, column: p.position + i }
    })
  })
}

function cabinet(uid) {
  const fill = (name) => 'url(#' + uid + name + ')'
  function gradient(key, colours, horizontal = false) {
    return (
      '<linearGradient id="' +
      uid +
      key +
      '" x2="' +
      (horizontal ? 1 : 0) +
      '" y2="' +
      (horizontal ? 0 : 1) +
      '">' +
      colours
        .map(
          ([offset, c, opacity = 1]) =>
            '<stop offset="' + offset + '" stop-color="' + c + '" stop-opacity="' + opacity + '"/>',
        )
        .join('') +
      '</linearGradient>'
    )
  }
  const levels = shelves
    .map(({ order }) => {
      const y = 80 + 66 * order
      return `<g transform="translate(0,${y})">
      <rect x="31" y="-61" width="338" height="61" fill="${fill('back')}"/>
      <path d="M31 -61h6v56l-6 6ZM369 -61h-6v56l6 6Z" fill="#ae8763"/>
      <path d="M36 -9H364L378 2H22Z" fill="#ecd1ad"/>
      <path d="M31 -5H369L378 2H22Z" fill="${fill('top')}"/>
      <rect x="22" y="1" width="356" height="7" rx="1" fill="${fill('rail')}"/>
      <path d="M22 2H378M23 7H377" stroke="#fff7dc" stroke-width=".65" opacity=".8"/>
      ${Array.from(
        { length: 8 },
        (_, n) => `<g transform="translate(${44 + n * 42},2.6)">
        <rect width="18" height="4.3" rx=".7" fill="#fffae9"/>
        <path d="M2 1.4h6m-6 1.5h4M11 1.4h4m-4 1.5h3" stroke="#655546" stroke-width=".55"/>
      </g>`,
      ).join('')}
    </g>`
    })
    .join('')
  return `<svg class="shelf-unit" xmlns="${ns}" viewBox="0 0 400 306" role="img">
    <defs>
      ${gradient(
        'round',
        [
          [0, '#301909', 0.27],
          [0.15, 'white', 0.05],
          [0.23, 'white', 0.24],
          [0.42, 'white', 0],
          [0.67, '#491b0a', 0],
          [0.9, '#45210e', 0.22],
          [1, 'white', 0.14],
        ],
        true,
      )}
      ${gradient(
        'silver',
        [
          [0, '#918e81'],
          [0.3, '#faf9ef'],
          [0.82, '#afaca1'],
          [1, '#dfdac9'],
        ],
        true,
      )}
      ${gradient('back', [
        [0, '#aa8a66'],
        [0.19, '#cfb591'],
        [0.86, '#e8d6b9'],
        [1, '#b9a385'],
      ])}
      ${gradient('rail', [
        [0, '#f3e0bd'],
        [0.2, '#e7c299'],
        [0.9, '#cb9b69'],
        [1, '#936639'],
      ])}
      ${gradient('top', [
        [0, '#c3a581'],
        [1, '#f6ddba'],
      ])}
      ${gradient(
        'post',
        [
          [0, '#b18456'],
          [0.12, '#f5dfc1'],
          [0.4, '#dec098'],
          [0.91, '#d7af79'],
          [1, '#b18456'],
        ],
        true,
      )}
      <radialGradient id="${uid}floor"><stop stop-color="#54432e" stop-opacity=".34"/><stop offset="1" stop-color="#54432e" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="200" cy="292" rx="199" ry="13" fill="${fill('floor')}"/>
    <path d="M29 280h342v13H29Z" fill="#896445"/>
    <path d="M31 282h338v6H31Z" fill="#764f2f"/>
    <rect x="21" y="12" width="358" height="274" rx="2" fill="#8e673f"/>
    <rect x="21" y="12" width="11" height="274" rx="2" fill="${fill('post')}"/>
    <rect x="368" y="12" width="11" height="274" rx="2" fill="${fill('post')}"/>
    <path d="M31 6H369L382 12H18Z" fill="#e9d0aa"/>
    <rect x="18" y="12" width="364" height="9" rx="1.8" fill="${fill('rail')}"/>
    ${levels}
    <g class="shelf-stock"></g>
  </svg>`
}

export function mountShelf(node) {
  const uid = 'bay' + ++instance + '-'
  node.innerHTML = `<div class="shelf-demo">
    ${cabinet(uid)}
    <div class="shelf-switch" role="group" aria-label="Store profile">
      ${storeProfiles.map((p) => `<button type="button" data-market="${p.id}">${labels[p.id]}</button>`).join('')}
    </div>
    <div class="shelf-summary" aria-live="polite" aria-atomic="true"></div>
  </div>`
  const graphic = node.querySelector('.shelf-unit')
  const layer = node.querySelector('.shelf-stock')
  const buttons = [...node.querySelectorAll('[data-market]')]
  const summary = node.querySelector('.shelf-summary')
  const packages = new Map()
  let selected
  function select(profile) {
    if (selected === profile) return
    const animate = !!selected && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    selected = profile
    const items = stock(profile)
    const used = new Set()
    const tally = {}
    for (const { key, product, row, column } of items) {
      used.add(key)
      tally[product.category] = (tally[product.category] || 0) + 1
      let group = packages.get(key)
      const newItem = !group
      if (!group) {
        group = document.createElementNS(ns, 'g')
        group.innerHTML =
          '<title>' + product.name.replaceAll('&', '&amp;') + '</title>' + packaging(product.id, uid)
        packages.set(key, group)
        layer.append(group)
      }
      group.classList.toggle('shelf-slide', animate && !newItem)
      group.style.transitionDelay = animate ? column * 12 + row * 9 + 'ms' : '0ms'
      group.style.transform = 'translate(' + (53 + column * 42) + 'px,' + (80 + row * 66) + 'px)'
      if (newItem && animate && group.animate) {
        group.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 275,
          delay: 110 + column * 16,
          fill: 'backwards',
        })
      }
    }
    for (const [key, group] of packages)
      if (!used.has(key)) {
        group.remove()
        packages.delete(key)
      }
    for (const button of buttons)
      button.setAttribute('aria-pressed', String(button.dataset.market === profile.id))
    const [category, count] = Object.entries(tally).sort((a, b) => b[1] - a[1])[0]
    summary.textContent = count + ' of ' + items.length + ' spots for ' + families[category] + '.'
    graphic.setAttribute(
      'aria-label',
      profile.name +
        '. ' +
        Object.entries(tally)
          .map(([id, n]) => n + ' ' + families[id])
          .join(', ') +
        '.',
    )
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => select(storeProfiles[i])))
  select(storeProfiles[0])
}
