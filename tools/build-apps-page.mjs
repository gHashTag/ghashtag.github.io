#!/usr/bin/env node
/*
 * build-apps-page.mjs -- generate apps/index.html from specs/clients.t27.
 *
 * The registry is the only source: every client app's title, address and build
 * hash come out of the spec file. A registry that does not parse is an error,
 * never a partially rendered page.
 *
 * Only real clients are shown (PUBLISHED and KIND = "client"). Demo rows of the
 * factory (Bakery, Teahouse) are not client apps and are not drawn.
 *
 * Each client carries its white wave rosette on a black starry ground, the same
 * mark the welcome screens and the SWARM marketplace use
 * (rosette(seed) from Kit/guilloche.ts). No colour, no spheres, no letter discs.
 *
 *   node tools/build-apps-page.mjs          # write apps/index.html
 *   node tools/build-apps-page.mjs --check  # compare with what is on disk
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const SPEC = join(ROOT, 'specs', 'clients.t27')
const OUT = join(ROOT, 'apps', 'index.html')

function parseRegistry(text) {
  const rows = (name) => {
    const m = text.match(new RegExp(name + '\\s*:\\s*\\[\\d*\\]\\s*(?:str|bool)\\s*=\\s*\\[([\\s\\S]*?)\\];'))
    if (!m) throw new Error(`registry: ${name} is missing`)
    return [...m[1].matchAll(/"([^"]*)"|true|false/g)].map((x) => x[1] ?? (x[0] === 'true'))
  }
  const count = Number((text.match(/APP_COUNT\s*:\s*u32\s*=\s*(\d+)/) || [])[1])
  const version = Number((text.match(/VERSION\s*:\s*u8\s*=\s*(\d+)/) || [])[1])
  const f = {
    id: rows('ID'), kind: rows('KIND'), title: rows('TITLE'), note: rows('NOTE'),
    url: rows('URL'), sha: rows('SHA256'), spec: rows('SPEC'), pub: rows('PUBLISHED'),
  }
  if (!count) throw new Error('registry: APP_COUNT is missing')
  for (const [k, v] of Object.entries(f)) if (v.length !== count) throw new Error(`registry: ${k} has ${v.length} rows, APP_COUNT says ${count}`)
  const ids = new Set(f.id)
  if (ids.size !== count) throw new Error('registry: duplicate client ids')
  return { f, version }
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))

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
  givel: '<path d="M5 21V6l7-3 7 3v15M3 21h18M9 9.5h1.5M13.5 9.5H15M9 13h1.5M13.5 13H15M9 16.5h1.5M13.5 16.5H15"/>',
  goodtime: '<path d="M4.5 19.5l4.6-11.2 6.6 6.6-11.2 4.6zM12.5 4.5c.9 1.2 2.1 1.2 3 0M15.5 8.5c.9 1.2 2.1 1.2 3 0M10.5 2.2c.4.9 1.1 1.3 2 .9"/><circle cx="17.4" cy="4.2" r=".9" fill="currentColor" stroke="none"/><circle cx="19.2" cy="11.6" r=".9" fill="currentColor" stroke="none"/><circle cx="12.4" cy="3.3" r=".7" fill="currentColor" stroke="none"/>',
  leela: '<circle cx="12" cy="12" r="2"/><path d="M12 10c-.4-2.2.4-4.6 2.5-4.6s2.4 2.7-.5 4.6M14 12c2.2-.4 4.6.4 4.6 2.5s-2.7 2.4-4.6-.5M12 14c.4 2.2-.4 4.6-2.5 4.6s-2.4-2.7.5-4.6M10 12c-2.2.4-4.6-.4-4.6-2.5s2.7-2.4 4.6.5M12 18v3"/>',
  turbobot: '<path d="M12 3.2l2.7 5.8 6.3.7-4.7 4.2 1.3 6.2L12 17l-5.6 3.1 1.3-6.2L3 9.7l6.3-.7z"/>',
}
const FALLBACK_ICON = '<circle cx="12" cy="12" r="7"/>'

function page(f, version) {
  const clients = f.id.map((id, i) => ({
    id, title: f.title[i], note: f.note[i], url: f.url[i], sha: f.sha[i],
    pub: f.pub[i] && f.kind[i] === 'client',
  })).filter((a) => a.pub)
  const cards = clients.map((a, i) => {
    const paths = rosette(a.id).map((d) => `<path d="${d}"/>`).join('')
    const icon = ICONS[a.id] || FALLBACK_ICON
    return `      <a class="mkt-card" href="${esc(a.url)}" data-app="${esc(a.id)}" style="--k:${i}" title="${esc(a.title)}">
        <span class="mkt-sign" aria-hidden="true"><svg class="mkt-ring" viewBox="-100 -100 200 200">${paths}</svg><svg class="mkt-ico" viewBox="0 0 24 24">${icon}</svg></span>
        <span class="mkt-name">${esc(a.title)}</span>
        <span class="mkt-note">${esc(a.note)}</span>
      </a>`
  }).join('\n')
  return `<!doctype html>
<!-- Generated by tools/build-apps-page.mjs from specs/clients.t27: do not edit, change the registry. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Applications &mdash; t27.ai</title>
<meta name="description" content="Client applications on t27.ai: GIVEL, Good Time Agency, Leela, TurboBot Concierge. Open one from the SWARM marketplace.">
<style>
  :root { --ink:#f8f8f8; --dim:#8a8a8a; --line:#2a2a2a; --space:#000; }
  * { box-sizing: border-box; }
  html, body { min-height: 100%; }
  body { margin:0; background:var(--space); color:var(--ink); overflow-x:hidden;
         font:16px/1.55 "Outfit","JetBrains Mono",ui-monospace,monospace; }
  #stars { position:fixed; inset:0; width:100%; height:100%; z-index:0; pointer-events:none; }
  header { position:relative; z-index:2; display:flex; align-items:center; gap:14px;
           padding:22px 24px; border-bottom:1px solid rgba(255,255,255,.08);
           background:linear-gradient(#000c,#0000); backdrop-filter:blur(4px); }
  header b { font-size:20px; letter-spacing:.06em; }
  header a { color:var(--dim); text-decoration:none; margin-left:auto; }
  header a:hover { color:var(--ink); }
  main { position:relative; z-index:1; padding:34px 24px 90px; max-width:1180px; margin:0 auto; }
  p.lede { color:var(--dim); max-width:64ch; margin:0 auto 8px; text-align:center; }
  .field { position:relative; display:grid; gap:40px 28px; margin-top:34px;
           grid-template-columns:repeat(4,minmax(0,1fr)); align-items:start; }
  .mkt-card { position:relative; display:flex; flex-direction:column; align-items:center; text-align:center;
              gap:8px; padding:18px 12px 18px; border:1px solid rgba(255,255,255,.1); border-radius:20px;
              background:rgba(255,255,255,.02); text-decoration:none; color:inherit;
              transition:border-color .25s ease, background .25s ease, transform .25s ease; }
  .mkt-card:hover, .mkt-card:focus-visible { border-color:rgba(255,255,255,.4); background:rgba(255,255,255,.05);
              transform:translateY(-2px); outline:none; }
  .mkt-card:focus-visible { box-shadow:0 0 0 2px #f8f8f8; }
  .mkt-sign { position:relative; display:grid; place-items:center; width:200px; height:200px; max-width:100%; }
  .mkt-ring { position:absolute; inset:0; width:100%; height:100%; fill:none; stroke:#f8f8f8;
              stroke-width:1.05; stroke-linejoin:round; opacity:.78; animation:mkt-drift 42s linear infinite; }
  .mkt-card:nth-child(2) .mkt-ring { animation-duration:52s; animation-direction:reverse; }
  .mkt-card:nth-child(3) .mkt-ring { animation-duration:47s; }
  .mkt-card:nth-child(4) .mkt-ring { animation-duration:57s; animation-direction:reverse; }
  @keyframes mkt-drift { to { transform:rotate(360deg); } }
  .mkt-ico { position:relative; width:52px; height:52px; fill:none; stroke:#f8f8f8; stroke-width:1.4;
             stroke-linecap:round; stroke-linejoin:round; }
  .mkt-name { font-size:18px; letter-spacing:.03em; }
  .mkt-note { color:var(--dim); font-size:13px; max-width:30ch; }
  footer { position:relative; z-index:1; margin-top:40px; text-align:center; color:#5f6a75; font-size:12.5px; }
  @media (max-width:900px) { .field { grid-template-columns:repeat(2,minmax(0,1fr)); gap:20px 14px; }
    .mkt-sign { width:150px; height:150px; } .mkt-name { font-size:16px; } }
  @media (prefers-reduced-motion: reduce) { .mkt-ring { animation:none; } }
</style>
</head>
<body>
<canvas id="stars" aria-hidden="true"></canvas>
<header>
  <b>t27.ai / apps</b>
  <a href="/#v-q-factory">back to SWARM</a>
</header>
<main>
  <p class="lede">Client applications of t27.ai. Four clients, four wave marks, one SWARM marketplace.</p>
  <div class="field">
${cards}
  </div>
  <footer>${clients.length} client apps &mdash; registry v${version} &mdash; generated from specs/clients.t27</footer>
</main>
<script>
(function () {
  var APPS = ${JSON.stringify(clients.map(({ id, title, url, sha }) => ({ id, title, url, sha })))};
  var canvas = document.getElementById('stars');
  var ctx = canvas.getContext('2d');
  var W = 0, H = 0, DPR = Math.min(2, window.devicePixelRatio || 1);
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stars = [];
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.floor(W * DPR); canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    build();
  }
  function build() {
    stars = [];
    var count = Math.round(Math.min(420, (W * H) / 4200));
    for (var i = 0; i < count; i++) {
      stars.push({ x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1.3 + 0.25, a: Math.random() * 0.65 + 0.18,
        p: Math.random() * Math.PI * 2, s: Math.random() * 0.9 + 0.25 });
    }
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var tw = reduce ? 1 : (0.55 + 0.45 * Math.sin(t * 0.0012 * s.s + s.p));
      ctx.globalAlpha = s.a * tw;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x, s.y + (reduce ? 0 : Math.sin(t * 0.0002 * s.s + s.p) * 8), s.r, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (!reduce) requestAnimationFrame(draw);
  }
  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(draw);
  if (reduce) draw(0);
})();
</script>
</body>
</html>
`
}

const text = readFileSync(SPEC, 'utf8')
const { f, version } = parseRegistry(text)
const html = page(f, version || 1)
if (process.argv.includes('--check')) {
  const onDisk = readFileSync(OUT, 'utf8')
  if (onDisk !== html) { console.error('apps/index.html is not what the registry generates; run the generator'); process.exit(1) }
  console.log(`apps/index.html matches the registry (${f.id.length} rows)`)
} else {
  writeFileSync(OUT, html)
  console.log(`wrote apps/index.html from ${f.id.length} registry rows`)
}
