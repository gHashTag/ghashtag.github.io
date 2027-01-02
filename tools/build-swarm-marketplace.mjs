#!/usr/bin/env node
/*
 * build-swarm-marketplace.mjs -- put the client marketplace inside the SWARM
 * view of the t27.ai front page (index.html and ru/index.html).
 *
 * The SWARM item of the rail (#v-q-factory) opens the view #w-q-factory, an
 * iframe of the Queen factory. This script adds the marketplace band on top of
 * that view: the four client apps (GIVEL, Good Time Agency, Leela, TurboBot),
 * each drawn with the white wave rosette from the welcome screens
 * (apps/vibee-editor/player/src/components/Kit/guilloche.ts: rosette(seed)),
 * on a black starry ground. Links go to /apps/<slug>/, the app launch address.
 *
 * No colour, no spheres, no letter discs. Bakery/Teahouse are not clients and
 * are not shown. The existing view and its iframe are kept.
 *
 *   node tools/build-swarm-marketplace.mjs          # write both pages
 *   node tools/build-swarm-marketplace.mjs --check  # fail if the pages differ
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const PAGES = [
  { file: join(ROOT, 'index.html'), lang: 'en' },
  { file: join(ROOT, 'ru', 'index.html'), lang: 'ru' },
]
const START = '<!-- mkt:start -->'
const END = '<!-- mkt:end -->'
const CSS_START = '/* mkt:css */'
const CSS_END = '/* mkt:css-end */'

/** xmur3 into mulberry32 -- the same draw of guilloche.ts. */
function draws(seed) {
  let h = 1779033703 ^ seed.length
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return () => {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Closed curves around 0,0 inside a circle of radius 100, centre open. */
function rosette(seed) {
  const next = draws(seed)
  const petals = 9 + 3 * Math.floor(next() * 4)
  const weave = 3 + 3 * Math.floor(next() * 2)
  const depth = 0.045 + next() * 0.03
  const turn = next() * Math.PI
  const count = 13
  return Array.from({ length: count }, (_, k) => {
    const t = k / (count - 1)
    const base = 63 + 27 * t
    const pts = Array.from({ length: 90 }, (_, i) => {
      const a = (i / 90) * Math.PI * 2
      const r = base * (1 + depth * Math.cos(petals * a + turn + t * Math.PI * 2) + 0.018 * Math.cos(weave * a - turn * 2 + t * Math.PI))
      return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`
    })
    return `M${pts.join('L')}Z`
  })
}

const ICONS = {
  // building
  givel: '<path d="M5 21V6l7-3 7 3v15M3 21h18M9 9.5h1.5M13.5 9.5H15M9 13h1.5M13.5 13H15M9 16.5h1.5M13.5 16.5H15"/>',
  // party popper with confetti
  goodtime: '<path d="M4.5 19.5l4.6-11.2 6.6 6.6-11.2 4.6zM12.5 4.5c.9 1.2 2.1 1.2 3 0M15.5 8.5c.9 1.2 2.1 1.2 3 0M10.5 2.2c.4.9 1.1 1.3 2 .9"/><circle cx="17.4" cy="4.2" r=".9" fill="currentColor" stroke="none"/><circle cx="19.2" cy="11.6" r=".9" fill="currentColor" stroke="none"/><circle cx="12.4" cy="3.3" r=".7" fill="currentColor" stroke="none"/>',
  // flower
  leela: '<circle cx="12" cy="12" r="2"/><path d="M12 10c-.4-2.2.4-4.6 2.5-4.6s2.4 2.7-.5 4.6M14 12c2.2-.4 4.6.4 4.6 2.5s-2.7 2.4-4.6-.5M12 14c.4 2.2-.4 4.6-2.5 4.6s-2.4-2.7.5-4.6M10 12c-2.2.4-4.6-.4-4.6-2.5s2.7-2.4 4.6.5M12 18v3"/>',
  // star
  turbobot: '<path d="M12 3.2l2.7 5.8 6.3.7-4.7 4.2 1.3 6.2L12 17l-5.6 3.1 1.3-6.2L3 9.7l6.3-.7z"/>',
}

const APPS = [
  { id: 'givel', slug: 'givel', title: 'GIVEL', en: 'Phuket property and services', ru: 'Недвижимость и услуги на Пхукете' },
  { id: 'goodtime', slug: 'goodtime', title: 'Good Time Agency', en: 'Events and parties', ru: 'Туры, события и квесты' },
  { id: 'leela', slug: 'leela', title: 'Leela', en: 'Knowledge and wisdom', ru: 'Настольная игра самопознания' },
  { id: 'turbobot', slug: 'turbobot', title: 'Аренда байков', en: 'Bike and scooter rental. One request — a bike for the day.', ru: 'Аренда байков и скутеров. Один запрос — байк на день.' },
]

const T = {
  en: { kicker: 'CLIENT APPS', title: 'Client marketplace', lede: 'Four client apps live on t27.ai. Each mark is its own wave rosette. Open an app from here.' },
  ru: { kicker: 'КЛИЕНТСКИЕ ПРИЛОЖЕНИЯ', title: 'Маркетплейс клиентов', lede: 'Четыре клиентских приложения на t27.ai. У каждого свой волновой знак. Откройте приложение отсюда.' },
}

function fragment(lang) {
  const t = T[lang]
  const cards = APPS.map((a, i) => {
    const paths = rosette(a.id).map((d) => `<path d="${d}"/>`).join('')
    return `    <a class="mkt-card" href="/apps/${a.slug}/" data-app="${a.slug}" style="--k:${i}">
      <span class="mkt-sign" aria-hidden="true"><svg class="mkt-ring" viewBox="-100 -100 200 200">${paths}</svg><svg class="mkt-ico" viewBox="0 0 24 24">${ICONS[a.id]}</svg></span>
      <b class="mkt-name">${a.title}</b>
      <span class="mkt-note">${lang === 'ru' ? a.ru : a.en}</span>
    </a>`
  }).join('\n')
  return `${START}
  <div class="mkt" id="client-marketplace" role="region" aria-label="${t.title}">
    <p class="mkt-k">${t.kicker}</p>
    <h2 class="mkt-t">${t.title}</h2>
    <p class="mkt-l">${t.lede}</p>
    <div class="mkt-grid">
${cards}
    </div>
  </div>
  ${END}`
}

const CSS = `${CSS_START}
.mkt{flex:none;position:relative;max-height:66vh;overflow:auto;padding:22px 20px 24px;background:#000;background-image:radial-gradient(1px 1px at 12% 18%,#fff8,transparent 60%),radial-gradient(1px 1px at 34% 62%,#fff6,transparent 60%),radial-gradient(1.2px 1.2px at 58% 26%,#fff7,transparent 60%),radial-gradient(1px 1px at 78% 48%,#fff5,transparent 60%),radial-gradient(1px 1px at 90% 12%,#fff7,transparent 60%),radial-gradient(1px 1px at 22% 88%,#fff5,transparent 60%),radial-gradient(1px 1px at 66% 82%,#fff6,transparent 60%),radial-gradient(1px 1px at 46% 6%,#fff5,transparent 60%);border-bottom:1px solid rgba(255,255,255,.08)}
.mkt *{box-sizing:border-box}
/* On the SWARM view the course-helper chat must not cover the marketplace. */
#v-q-factory:target~.chat,#v-q-factory:target~.chat-open{display:none}
.mkt-k{margin:0 0 4px;color:#8a8a8a;font-size:11px;letter-spacing:.18em;text-transform:uppercase}
.mkt-t{margin:0 0 4px;color:#f8f8f8;font-size:26px;line-height:1.15;font-weight:700}
.mkt-l{margin:0 0 16px;color:#9a9a9a;font-size:14px;max-width:70ch}
.mkt-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.mkt-card{display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;padding:14px 10px 16px;border:1px solid rgba(255,255,255,.1);border-radius:18px;background:rgba(255,255,255,.02);color:#f8f8f8;text-decoration:none;transition:border-color .25s ease,background .25s ease,transform .25s ease}
.mkt-card:hover,.mkt-card:focus-visible{border-color:rgba(255,255,255,.4);background:rgba(255,255,255,.05);transform:translateY(-2px);outline:none}
.mkt-card:focus-visible{box-shadow:0 0 0 2px #f8f8f8}
.mkt-sign{position:relative;display:grid;place-items:center;width:168px;height:168px;max-width:100%}
.mkt-ring{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:#f8f8f8;stroke-width:1.05;stroke-linejoin:round;opacity:.78;animation:mkt-drift 42s linear infinite}
.mkt-card:nth-child(2) .mkt-ring{animation-duration:52s;animation-direction:reverse}
.mkt-card:nth-child(3) .mkt-ring{animation-duration:47s}
.mkt-card:nth-child(4) .mkt-ring{animation-duration:57s;animation-direction:reverse}
@keyframes mkt-drift{to{transform:rotate(360deg)}}
.mkt-ico{position:relative;width:44px;height:44px;fill:none;stroke:#f8f8f8;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round}
.mkt-name{font-size:16px;letter-spacing:.02em}
.mkt-note{color:#8a8a8a;font-size:12.5px;line-height:1.4;max-width:24ch}
@media (max-width:900px){.mkt-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.mkt-sign{width:132px;height:132px}.mkt-t{font-size:22px}}
@media (prefers-reduced-motion:reduce){.mkt-ring{animation:none}}
${CSS_END}`

function apply(file, lang) {
  let s = readFileSync(file, 'utf8')
  // CSS: replace old block or add before the first </style>
  const c0 = s.indexOf(CSS_START)
  if (c0 >= 0) {
    const c1 = s.indexOf(CSS_END, c0) + CSS_END.length
    s = s.slice(0, c0) + CSS + s.slice(c1)
  } else {
    const i = s.indexOf('</style>')
    if (i < 0) throw new Error(`${file}: no </style>`)
    s = s.slice(0, i) + CSS + '\n' + s.slice(i)
  }
  // Marketplace band: at the top of the SWARM view (#w-q-factory), before the iframe
  const view = '<section class="view" id="w-q-factory">'
  const v = s.indexOf(view)
  if (v < 0) throw new Error(`${file}: no SWARM view #w-q-factory`)
  const after = v + view.length
  const frag = fragment(lang)
  const s0 = s.indexOf(START, after)
  if (s0 >= 0 && s.indexOf('</section>', s0) > -1 && s0 - after < 200) {
    const s1 = s.indexOf(END, s0) + END.length
    // keep surrounding whitespace as is
    s = s.slice(0, s0) + frag + s.slice(s1)
  } else {
    s = s.slice(0, after) + '\n  ' + frag + s.slice(after)
  }
  return s
}

const check = process.argv.includes('--check')
let bad = 0
for (const p of PAGES) {
  const before = readFileSync(p.file, 'utf8')
  const after = apply(p.file, p.lang)
  if (check) {
    if (before !== after) { console.error(`DIFF ${p.file}`); bad++ } else console.log(`ok ${p.file}`)
  } else {
    if (before !== after) { writeFileSync(p.file, after); console.log(`wrote ${p.file}`) } else console.log(`same ${p.file}`)
  }
}
if (check && bad) process.exit(1)
