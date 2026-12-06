// Renders every image used by the profile README into ../assets, in a dark
// and a light version. Edit the data below, then run:
//
//   cd tools && npm install && npx playwright install chromium && npm run build
//
// The look follows the "blueprint" theme of the portfolio: JetBrains Mono,
// sharp corners, corner brackets and a cyan/teal accent on a grid.

import { mkdir, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const materialSymbols = require('@iconify-json/material-symbols/icons.json')
const simpleIcons = require('@iconify-json/simple-icons/icons.json')

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets')

// ── Content ────────────────────────────────────────────────────

const profile = {
  name: 'Boussadjra Brahim',
  title: 'Fullstack Developer',
  status: ['STATUS: ONLINE', 'LOC: ALGIERS, DZ', 'VUE · NUXT · NESTJS'],
  layers: [
    { label: 'Client', tech: 'vue · nuxt' },
    { label: 'Contract', tech: 'type-safe api', strong: true },
    { label: 'Server', tech: 'nestjs · postgres' },
  ],
}

const buttons = [
  { file: 'website', label: 'Website', icon: 'ms:globe' },
  { file: 'blog', label: 'Blog', icon: 'ms:article-sharp' },
  { file: 'stackoverflow', label: 'Stack Overflow', icon: 'si:stackoverflow' },
  { file: 'linkedin', label: 'LinkedIn', icon: 'si:linkedin' },
  { file: 'x', label: 'X', icon: 'si:x' },
  { file: 'all-posts', label: 'All posts', icon: 'ms:arrow-right-alt', iconAfter: true },
]

const headIcons = [
  { file: 'head-work', icon: 'ms:terminal-sharp' },
  { file: 'head-repos', icon: 'ms:folder-code-sharp' },
  { file: 'head-blog', icon: 'ms:edit-note-sharp' },
]

const themeIcons = [
  { file: 'theme-frontend', icon: 'ms:web-sharp' },
  { file: 'theme-backend', icon: 'ms:dns-sharp' },
  { file: 'theme-community', icon: 'ms:forum-sharp' },
]

const repos = [
  {
    name: 'vuestrata',
    description: 'An opinionated Vue application foundation with enforced architecture, generators and 12 design personalities.',
    tag: 'Vue',
    language: 'TypeScript',
  },
  {
    name: 'vueye-table',
    description: 'A Vue framework for data, data tables and spreadsheets.',
    tag: 'Vue',
    language: 'TypeScript',
  },
  {
    name: 'taqwim',
    description: 'Hijri date utilities and an accessible calendar for Vue, React, Svelte, Solid and Angular.',
    tag: 'Hijri calendar',
    language: 'TypeScript',
  },
  {
    name: 'queryweave',
    description: 'A framework-independent, type-safe URL state engine for the browser, the server, Vue and Nuxt.',
    tag: 'URL state',
    language: 'TypeScript',
  },
]

const languageColors = { TypeScript: '#3178c6', JavaScript: '#f1e05a', Vue: '#41b883' }

// ── Blueprint tokens (same values as the portfolio's main.css) ──

const themes = {
  dark: {
    bg: '#0a0f1a',
    accent: '#00e5ff',
    rgb: '0, 229, 255',
    heading: '#f1f5f9',
    text: '#cbd5e1',
    secondary: '#94a3b8',
    muted: '#64748b',
    border: 'rgba(0, 229, 255, 0.28)',
    strong: 'rgba(0, 229, 255, 0.7)',
    grid: 'rgba(0, 229, 255, 0.045)',
    gridStrong: 'rgba(0, 229, 255, 0.08)',
    fill: 'rgba(0, 229, 255, 0.08)',
    gradient: 'linear-gradient(135deg, #00e5ff, #00bcd4, #26c6da)',
    glow: 'rgba(0, 229, 255, 0.07)',
    online: '#34d399',
  },
  light: {
    bg: '#f0f4f8',
    accent: '#006064',
    rgb: '0, 96, 100',
    heading: '#0f172a',
    text: '#1e293b',
    secondary: '#334155',
    muted: '#475569',
    border: 'rgba(0, 96, 100, 0.4)',
    strong: 'rgba(0, 96, 100, 0.8)',
    grid: 'rgba(0, 96, 100, 0.07)',
    gridStrong: 'rgba(0, 96, 100, 0.12)',
    fill: 'rgba(0, 96, 100, 0.07)',
    gradient: 'linear-gradient(135deg, #004d40, #00695c, #00838f)',
    glow: 'rgba(0, 96, 100, 0)',
    online: '#059669',
  },
}

// ── Helpers ────────────────────────────────────────────────────

function icon(id, size) {
  const [set, name] = id.split(':')
  const data = (set === 'si' ? simpleIcons : materialSymbols).icons[name]
  if (!data) throw new Error(`Unknown icon: ${id}`)
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor">${data.body}</svg>`
}

async function fontFace(pkg, file, family, weight) {
  const path = require.resolve(`${pkg}/files/${file}`)
  const data = (await readFile(path)).toString('base64')
  return `@font-face { font-family: '${family}'; font-weight: ${weight}; src: url(data:font/woff2;base64,${data}) format('woff2'); }`
}

async function loadFonts() {
  const mono = [400, 500, 700, 800].map((w) =>
    fontFace('@fontsource/jetbrains-mono', `jetbrains-mono-latin-${w}-normal.woff2`, 'JetBrains Mono', w))
  const sans = [400, 500].map((w) =>
    fontFace('@fontsource/inter', `inter-latin-${w}-normal.woff2`, 'Inter', w))
  return (await Promise.all([...mono, ...sans])).join('\n')
}

function baseCss(t) {
  return `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { background: transparent; }
    body { font-family: 'Inter', sans-serif; -webkit-font-smoothing: antialiased; color: ${t.text}; }
    .mono { font-family: 'JetBrains Mono', monospace; }
    .icon { display: block; flex: none; }
    #asset { position: relative; display: inline-flex; background: ${t.bg}; border: 1px solid ${t.border}; }
    /* Corner brackets, top left and bottom right */
    .bracket::before, .bracket::after {
      content: ''; position: absolute; width: var(--leg, 12px); height: var(--leg, 12px);
      border: 0 solid ${t.strong};
    }
    .bracket::before { top: -1px; left: -1px; border-width: 2px 0 0 2px; }
    .bracket::after { bottom: -1px; right: -1px; border-width: 0 2px 2px 0; }
    .grid { position: absolute; inset: 0; }
  `
}

// ── Templates ──────────────────────────────────────────────────

function banner(t) {
  const layers = profile.layers.map((layer, i) => `
    ${i ? '<div class="link"><i></i></div>' : ''}
    <div class="layer bracket ${layer.strong ? 'strong' : ''}">
      <span class="index">0${i + 1}</span>
      <span class="label">${layer.label}</span>
      <span class="tech">${layer.tech}</span>
    </div>`).join('')

  const status = profile.status.map((item, i) =>
    `${i ? '<b>|</b>' : '<i class="dot"></i>'}<span>${item}</span>`).join('')

  return {
    css: `
      #asset { width: 1280px; height: 320px; --leg: 22px; overflow: hidden; }
      .grid {
        background-image:
          linear-gradient(${t.gridStrong} 1px, transparent 1px), linear-gradient(90deg, ${t.gridStrong} 1px, transparent 1px),
          linear-gradient(${t.grid} 1px, transparent 1px), linear-gradient(90deg, ${t.grid} 1px, transparent 1px);
        background-size: 80px 80px, 80px 80px, 20px 20px, 20px 20px;
        background-position: -1px -1px;
      }
      .glow { position: absolute; left: -80px; top: -140px; width: 900px; height: 600px;
        background: radial-gradient(closest-side, ${t.glow}, transparent); }
      .coord { position: absolute; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: ${t.muted}; opacity: 0.75; }
      .coord.tr { top: 14px; right: 18px; }
      .coord.bl { bottom: 14px; left: 18px; }

      .intro { position: absolute; left: 72px; top: 0; bottom: 0; display: flex; flex-direction: column; justify-content: center; }
      .chip { align-self: flex-start; display: flex; align-items: center; gap: 10px; padding: 7px 14px;
        border: 1px solid ${t.border}; background: ${t.fill}; color: ${t.accent};
        font-size: 14px; letter-spacing: 0.2em; text-transform: uppercase; }
      .dot { display: inline-block; width: 7px; height: 7px; background: ${t.online}; }
      h1 { margin-top: 14px; font-size: 70px; line-height: 1.1; font-weight: 800; letter-spacing: -0.05em;
        background: ${t.gradient}; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
      .title { margin-top: 8px; font-size: 27px; font-weight: 400; letter-spacing: 0.02em; color: ${t.secondary}; }
      .title .prompt { color: ${t.accent}; opacity: 0.5; margin-right: 6px; }
      .title .cursor { color: ${t.accent}; margin-left: 4px; }
      .status { margin-top: 22px; display: flex; align-items: center; gap: 14px;
        font-size: 14.5px; letter-spacing: 0.14em; color: ${t.muted}; }
      .status b { font-weight: 400; color: ${t.accent}; opacity: 0.4; }
      .status .dot { margin-right: -4px; }

      .schematic { position: absolute; right: 72px; top: 0; bottom: 0; display: flex; align-items: center; gap: 22px; }
      .dimension { position: relative; align-self: stretch; margin: 43px 0; width: 14px;
        border-top: 1px solid ${t.strong}; border-bottom: 1px solid ${t.strong}; }
      .dimension::before { content: ''; position: absolute; left: 6px; top: 0; bottom: 0; width: 1px; background: ${t.border}; }
      .dimension span { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%) rotate(-90deg);
        padding: 0 10px; background: ${t.bg}; white-space: nowrap;
        font-size: 12px; letter-spacing: 0.2em; color: ${t.accent}; }
      .stack { display: flex; flex-direction: column; align-items: stretch; width: 352px; }
      .layer { position: relative; display: flex; align-items: center; gap: 14px; height: 58px; padding: 0 18px;
        border: 1px solid ${t.border}; background: ${t.bg}; --leg: 9px; }
      .layer.strong { border-color: ${t.strong}; background-image: linear-gradient(${t.fill}, ${t.fill}); }
      .layer .index { font-size: 13px; color: ${t.accent}; letter-spacing: 0.1em; }
      .layer .label { font-size: 17px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: ${t.heading}; }
      .layer .tech { margin-left: auto; font-size: 13.5px; letter-spacing: 0.04em; color: ${t.muted}; }
      .link { position: relative; height: 30px; }
      .link::before { content: ''; position: absolute; left: 50%; top: 0; bottom: 0; border-left: 1px dashed ${t.strong}; opacity: 0.7; }
      .link i { position: absolute; left: 50%; top: 50%; width: 7px; height: 7px; margin: -4px 0 0 -3px;
        transform: rotate(45deg); border: 1px solid ${t.strong}; background: ${t.bg}; }
    `,
    html: `
      <div id="asset" class="bracket mono">
        <div class="grid"></div><div class="glow"></div>
        <span class="coord tr">x:1280 y:0</span><span class="coord bl">x:0 y:320</span>
        <div class="intro">
          <div class="chip"><i class="dot"></i>sys.init //</div>
          <h1>${profile.name}</h1>
          <p class="title"><span class="prompt">$</span>${profile.title}<span class="cursor">|</span></p>
          <div class="status">${status}</div>
        </div>
        <div class="schematic">
          <div class="dimension"><span>END-TO-END TYPES</span></div>
          <div class="stack">${layers}</div>
        </div>
      </div>`,
  }
}

function button(t, { label, icon: id, iconAfter }) {
  const svg = icon(id, 15)
  return {
    css: `
      #asset { height: 34px; align-items: center; gap: 9px; padding: 0 14px; --leg: 6px;
        border-color: ${t.border}; background-image: linear-gradient(${t.fill}, ${t.fill}); color: ${t.accent};
        font-size: 12px; font-weight: 500; letter-spacing: 0.1em; text-transform: uppercase; white-space: nowrap; }
    `,
    html: `<div id="asset" class="bracket mono">${iconAfter ? `${label}${svg}` : `${svg}${label}`}</div>`,
  }
}

function iconTile(t, { icon: id }, size) {
  return {
    css: `
      #asset { width: ${size}px; height: ${size}px; align-items: center; justify-content: center;
        --leg: ${Math.round(size / 5)}px; background-image: linear-gradient(${t.fill}, ${t.fill}); color: ${t.accent}; }
    `,
    html: `<div id="asset" class="${size > 40 ? 'bracket' : ''}">${icon(id, Math.round(size * (size > 40 ? 0.54 : 0.64)))}</div>`,
  }
}

function repoCard(t, repo, index) {
  return {
    css: `
      #asset { width: 420px; height: 184px; flex-direction: column; padding: 20px 22px; --leg: 14px; }
      .grid {
        background-image: linear-gradient(${t.grid} 1px, transparent 1px), linear-gradient(90deg, ${t.grid} 1px, transparent 1px);
        background-size: 20px 20px; background-position: -1px -1px;
      }
      .top, .name, .description, .meta { position: relative; }
      .top { display: flex; align-items: center; gap: 8px; font-size: 12px; color: ${t.muted}; }
      .top .number { margin-left: auto; font-size: 10px; letter-spacing: 0.18em; color: ${t.accent}; opacity: 0.85; }
      .name { margin-top: 8px; font-size: 25px; font-weight: 700; letter-spacing: -0.03em; color: ${t.heading}; }
      .description { margin-top: 7px; font-size: 13.5px; line-height: 1.45; color: ${t.secondary}; }
      .meta { margin-top: auto; display: flex; align-items: center; gap: 14px; font-size: 11px; color: ${t.muted}; }
      .tag { padding: 3px 8px; border: 1px solid ${t.border}; background: ${t.fill}; color: ${t.accent};
        letter-spacing: 0.1em; text-transform: uppercase; }
      .language { display: flex; align-items: center; gap: 7px; letter-spacing: 0.04em; }
      .language i { width: 8px; height: 8px; background: ${languageColors[repo.language] ?? t.muted}; }
    `,
    html: `
      <div id="asset" class="bracket">
        <div class="grid"></div>
        <div class="top mono">${icon('si:github', 14)}<span>boussadjra /</span><span class="number">REPO // 0${index + 1}</span></div>
        <div class="name mono">${repo.name}</div>
        <p class="description">${repo.description}</p>
        <div class="meta mono">
          <span class="tag">${repo.tag}</span>
          <span class="language"><i></i>${repo.language}</span>
        </div>
      </div>`,
  }
}

// ── Render ─────────────────────────────────────────────────────

const jobs = (t) => [
  ['banner', banner(t)],
  ...buttons.map((b) => [`buttons/${b.file}`, button(t, b)]),
  ...headIcons.map((i) => [`icons/${i.file}`, iconTile(t, i, 28)]),
  ...themeIcons.map((i) => [`icons/${i.file}`, iconTile(t, i, 56)]),
  ...repos.map((r, i) => [`repos/${r.name}`, repoCard(t, r, i)]),
]

const fonts = await loadFonts()
const browser = await chromium.launch()
const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1400, height: 500 } })

for (const [mode, t] of Object.entries(themes)) {
  for (const [name, { css, html }] of jobs(t)) {
    const path = join(OUT, `${name}-${mode}.png`)
    await mkdir(dirname(path), { recursive: true })
    await page.setContent(`<!doctype html><style>${fonts}${baseCss(t)}${css}</style>${html}`)
    await page.evaluate(() => document.fonts.ready)
    await page.locator('#asset').screenshot({ path, omitBackground: true })
    console.log(`assets/${name}-${mode}.png`)
  }
}

await browser.close()
