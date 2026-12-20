// Builds the static site in docs/ in four languages (en at the root, pt, es
// and ja in folders): the home page (hero court, live demo, the migration
// journey, guides, FAQ), the four guides, the 404 page, sitemap and robots.
//
// Strings come from site/i18n/<lang>.json, the guide text from
// site/guides/<lang>.mjs and the translated rule texts from
// site/i18n/rules/<lang>.json. The demo results, the rule tables, the compat
// config and the fix preview are generated from the real code so they never
// drift.
//
//   npm run build && node scripts/build-live.mjs && node site/build.mjs && node scripts/highlight-docs.mjs
import { promises as fs, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { transformWithEsbuild } from 'vite'
import { createHash } from 'node:crypto'
import { analyze, analyzeSource, compatSnippet, fixSource, formatPretty, planFixes, RULES, VERSION } from '../dist/index.js'
import { findingMarks, gutter, kindOf, render, reportHtml, slim } from '../docs/live/view.js'
import { copyButton, fileIcon } from '../scripts/frame-parts.mjs'
import { EXAMPLES } from '../scripts/live/examples.mjs'
import { brandMark, courtScene, crack, heavenCloud, hop, icon, lostScene, sprite, tally } from './art.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(here, '..')
const docs = path.join(root, 'docs')

// Cache busting: ten hex of a sha256 over every asset source, appended as ?v= to
// each local script and stylesheet and to the relative imports of the scripts.
const VERSIONED = ['docs/site.js', 'docs/lost.js', 'docs/style.css', 'docs/fonts/fonts.css', 'docs/live/demo.js', 'docs/live/view.js', 'docs/live/engine.js', 'assets/seasons/seasons.js', 'assets/seasons/fx.js', 'assets/seasons/seasons.css']
const STAMP = /(\.js)\?v=[0-9a-f]{10}/g
export const V = createHash('sha256')
  .update(VERSIONED.map((f) => f + '\n' + readFileSync(path.join(root, f), 'utf8').replace(STAMP, '$1')).join('\n'))
  .digest('hex')
  .slice(0, 10)
const stampImports = (code) => code.replace(/((?:from\s*|import\(\s*)['"]\.\/[\w.-]+\.js)(?:\?v=[0-9a-f]{10})?(['"])/g, '$1?v=' + V + '$2')

export const LANGS = ['en', 'pt', 'es', 'ja']
const SITE = 'https://kwy404.github.io/vueleap/'
const REPO = 'https://github.com/kwy404/vueleap'
const NPM = 'https://www.npmjs.com/package/vueleap'
const AUTHOR_URL = 'https://github.com/kwy404'
const LINKEDIN = 'https://www.linkedin.com/in/alexandre-silva-173687256/'
const PUBLISHED = '2026-10-12'
const DATE = '2026-12-05'
const AUTHOR = { '@type': 'Person', name: 'Alexandre Kohler', url: AUTHOR_URL, sameAs: [AUTHOR_URL, LINKEDIN] }
const MONSOON_CSS = 'https://cdn.jsdelivr.net/npm/monsooncss@0.2.1/dist/monsoon.min.css'
const VOODOO_JS = 'https://cdn.jsdelivr.net/npm/voodoojs@1.1.1/dist/voodoo.full.min.js'
const LIBS = {
  monsoon: ['Monsoon', 'https://github.com/kwy404/monsoon'],
  voodoo: ['Voodoo.js', 'https://github.com/kwy404/Voodoo.js'],
  glyphfox: ['glyphfox', 'https://github.com/kwy404/glyphfox'],
}
const PROJECTS = [
  ['Monsoon', 'https://kwy404.github.io/monsoon/'],
  ['Voodoo.js', 'https://kwy404.github.io/Voodoo.js/'],
  ['glyphfox', 'https://kwy404.github.io/glyphfox/'],
  ['breakhound', 'https://kwy404.github.io/breakhound/'],
  ['graphemely', 'https://kwy404.github.io/graphemely/'],
  ['numberparrot', 'https://kwy404.github.io/numberparrot/'],
  ['edgegoat', 'https://kwy404.github.io/edgegoat/'],
  ['cookieowl', 'https://kwy404.github.io/cookieowl/'],
  ['installkite', 'https://kwy404.github.io/installkite/'],
  ['a11ymedic', 'https://kwy404.github.io/a11ymedic/'],
  ['fontsketch', 'https://kwy404.github.io/fontsketch/'],
  ['kastor', 'https://kwy404.github.io/kastor/'],
]
// Guide keys in reading order and their file names (the same in every language).
const GUIDES = [
  ['migrate', 'migrate-vue-2-to-vue-3.html', 'plan'],
  ['rules', 'vue-3-breaking-changes-checklist.html', 'checklist'],
  ['compat', 'vue-compat-build-flags.html', 'compat'],
  ['vmodel', 'v-model-changes-vue-3.html', 'vmodel'],
]
const STOP_IDS = ['scan', 'understand', 'fix', 'compat', 'ship']

// ------------------------------------------------------------ helpers
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const md = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>')
const plain = (s) => String(s).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ')
const slugify = (s) =>
  plain(s)
    .replace(/&[a-z]+;/g, '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')
/** Lowercase text for the client side filters, safe inside a single quoted expression. */
const searchable = (...parts) =>
  plain(parts.join(' '))
    .replace(/&[a-z]+;/g, ' ')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}@:._/ -]+/gu, ' ')
    .replace(/ +/g, ' ')
    .trim()
// Hyphens in names never start a new line: U+2011 does not break.
const nb = (s) => String(s).replaceAll('-', '‑')
const json = (data) => JSON.stringify(data).replace(/</g, '\\u003c')
const readJson = (file) => JSON.parse(readFileSync(path.join(here, file), 'utf8'))
const dirOf = (lang) => (lang === 'en' ? '' : `${lang}/`)
const urlOf = (lang, slug = 'index.html') => SITE + dirOf(lang) + (slug === 'index.html' ? '' : slug)

/** Loads one language and returns t(key, vars). A missing key fails the build. */
function strings(lang) {
  const data = readJson(`i18n/${lang}.json`)
  const t = (key, vars = {}) => {
    const v = key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), data)
    if (v === undefined) throw new Error(`site/i18n/${lang}.json: missing key ${key}`)
    return typeof v === 'string' ? v.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : v
  }
  t.data = data
  return t
}

/** The rules with their texts in one language (English comes from the code). */
function rulesFor(lang) {
  if (lang === 'en') return RULES
  const map = readJson(`i18n/rules/${lang}.json`)
  return RULES.map((r) => {
    const x = map[r.id]
    if (!x) throw new Error(`site/i18n/rules/${lang}.json: missing rule ${r.id}`)
    return { ...r, title: x.title, description: x.description }
  })
}

// ------------------------------------------------------------ shared data
const fixture = path.join(root, 'test/fixtures/vue2-app')
const demoResult = await analyze(fixture)
const fixPlan = await planFixes(demoResult)
const demoLines = formatPretty(demoResult, { color: true }).split('\n')
// eslint-disable-next-line no-control-regex
const stripAnsi = (line) => line.replace(/\x1b\[[0-9;]*m/g, '')
function ruleGroup(ruleId) {
  const start = demoLines.findIndex((l) => stripAnsi(l).includes(`  ${ruleId}  `))
  if (start === -1) throw new Error(`rule ${ruleId} not in output`)
  let end = start + 1
  while (end < demoLines.length && stripAnsi(demoLines[end]).trim() !== '') end++
  return demoLines.slice(start, end + 1)
}
function ansiToHtml(line) {
  const flags = new Set()
  let color = ''
  let out = ''
  // eslint-disable-next-line no-control-regex
  for (const part of line.split(/(\x1b\[[0-9;]*m)/)) {
    // eslint-disable-next-line no-control-regex
    const m = /^\x1b\[([0-9;]*)m$/.exec(part)
    if (m) {
      const n = Number(m[1])
      if (n === 1) flags.add('b')
      else if (n === 2) flags.add('d')
      else if (n === 22) flags.clear()
      else if (n === 39) color = ''
      else if ([31, 32, 33, 34, 36].includes(n)) color = `c${n}`
      continue
    }
    if (!part) continue
    const cls = [color, ...flags].filter(Boolean).join(' ')
    out += cls ? `<span class="${cls}">${esc(part)}</span>` : esc(part)
  }
  return out
}

// Code that is the same in every language.
const CODE = {
  viteConfig:
    "// vite.config.js\nimport vue from '@vitejs/plugin-vue'\n\nexport default {\n  resolve: { alias: { vue: '@vue/compat' } },\n  plugins: [\n    vue({\n      template: {\n        compilerOptions: {\n          compatConfig: { MODE: 3, COMPILER_FILTERS: true, COMPILER_V_BIND_SYNC: true },\n        },\n      },\n    }),\n  ],\n}",
  mainConfig: "// main.js\nimport { configureCompat } from 'vue'\n\nconfigureCompat({\n  MODE: 3,\n  GLOBAL_MOUNT: true,\n  INSTANCE_EVENT_EMITTER: true,\n  FILTERS: true,\n})",
  mainBefore: "import Vue from 'vue'\n\nVue.use(router)\n\nnew Vue({\n  store,\n  render: (h) => h(App),\n}).$mount('#app')",
  mainAfter: "import { createApp } from 'vue'\n\ncreateApp(App)\n  .use(router)\n  .use(store)\n  .mount('#app')",
  modeBefore: "// Default: Vue 2 behavior everywhere (MODE: 2)\nimport { configureCompat } from 'vue'\n\n// opt out feature by feature\nconfigureCompat({\n  FILTERS: false,\n  INSTANCE_EVENT_EMITTER: false,\n})",
  modeAfter: "// Recommended with vueleap: Vue 3 by default\nimport { configureCompat } from 'vue'\n\n// opt in only to what the code still needs\nconfigureCompat({\n  MODE: 3,\n  FILTERS: true,\n  INSTANCE_EVENT_EMITTER: true,\n})",
  vmValueBefore: "export default {\n  props: ['value'],\n  methods: {\n    onInput(event) {\n      this.$emit('input', event.target.value)\n    },\n  },\n}",
  vmValueAfter: "export default {\n  props: ['modelValue'],\n  emits: ['update:modelValue'],\n  methods: {\n    onInput(event) {\n      this.$emit('update:modelValue', event.target.value)\n    },\n  },\n}",
  vmModelBefore: "export default {\n  model: { prop: 'checked', event: 'change' },\n  props: ['checked'],\n}\n// parent: <my-checkbox v-model=\"agreed\" />",
  vmModelAfter: "export default {\n  props: ['checked'],\n  emits: ['update:checked'],\n}\n// parent: <my-checkbox v-model:checked=\"agreed\" />",
  vmSyncBefore: '<template>\n  <text-document :title.sync="doc.title" />\n</template>',
  vmSyncAfter: '<template>\n  <text-document v-model:title="doc.title" />\n</template>',
}

const PACKAGE_MANAGERS = [
  ['npm', 'npx vueleap', 'npm install --save-dev vueleap'],
  ['pnpm', 'pnpm dlx vueleap', 'pnpm add --save-dev vueleap'],
  ['yarn', 'yarn dlx vueleap', 'yarn add --dev vueleap'],
  ['bun', 'bunx vueleap', 'bun add --dev vueleap'],
]

// Live demo: real results for every example, computed now with the same code
// the browser runs after the first edit.
const liveExamples = EXAMPLES.map((ex) => ({
  ...ex,
  result: slim(fixSource(ex.code, { filename: ex.filename }), analyzeSource(ex.code, { filename: ex.filename }).findings),
}))

const fixable = RULES.filter((r) => r.fixable).length
const levelKey = demoResult.effort.level

// Source form of a code block; scripts/highlight-docs.mjs highlights it.
const DEFAULT_TITLES = { bash: 'Terminal', js: 'main.js', ts: 'main.ts', vue: 'Component.vue', html: 'index.html', yaml: 'ci.yml', css: 'styles.css', diff: 'npx vueleap --fix' }
const code = (lang, source, title = DEFAULT_TITLES[lang] ?? lang, bareId = '') =>
  `<pre data-title="${esc(title)}"${bareId ? ` data-frame="bare" data-id="${bareId}"` : ''}><code class="language-${lang}">${esc(source.trim())}</code></pre>`

// ------------------------------------------------------------ one language
async function buildLanguage(lang) {
  const t = strings(lang)
  const base = lang === 'en' ? '' : '../'
  const rules = rulesFor(lang)
  const ruleNames = Object.fromEntries(rules.map((r) => [r.id, r.title]))
  const copyLabels = { copy: t('common.copy'), copied: t('common.copied'), aria: t('common.copyCode', { what: '{what}' }) }
  const report = `${base}report-example.html`
  const link = (slug) => slug
  const home = './'
  const search = []
  const addEntry = (href, title, kind, text = '') => search.push({ href, title, kind, text })

  const compare = (language, before, after, titles = [], labels = ['Vue 2', 'Vue 3']) =>
    `<div class="vl-sbs"><figure class="vl-side is-before"><figcaption><span class="vl-side-dot" aria-hidden="true"></span>${esc(labels[0])}</figcaption>${code(language, before, titles[0])}</figure><figure class="vl-side is-after"><figcaption><span class="vl-side-dot" aria-hidden="true"></span>${esc(labels[1])}</figcaption>${code(language, after, titles[1])}</figure></div>`

  /** Terminal window with npm, pnpm, yarn and bun tabs. Every command stays in the static HTML. */
  function installTabs(id) {
    const tabs = PACKAGE_MANAGERS.map(
      ([pm], index) =>
        `<button type="button" role="tab" class="win-tab" id="${id}-tab-${pm}" aria-controls="${id}-${pm}" aria-selected="${index === 0}" :aria-selected="pm === '${pm}' ? 'true' : 'false'" @click="pm = '${pm}'; $storage.set('vueleap-pm', '${pm}')">${fileIcon('terminal')}<span>${pm}</span></button>`,
    ).join('')
    const panels = PACKAGE_MANAGERS.map(
      ([pm, run, add], index) =>
        `<div class="pm-panel" role="tabpanel" id="${id}-${pm}" aria-labelledby="${id}-tab-${pm}" :hidden="pm !== '${pm}'"${index === 0 ? '' : ' hidden'}>${code(
          'bash',
          `# ${t('install.once')}\n${run}\n\n# ${t('install.project')}\n${add}`,
          t('install.terminal', { pm }),
          `${id}-${pm}-code`,
        )}${copyButton(`${id}-${pm}-code`, t('install.commands', { pm }), copyLabels)}</div>`,
    ).join('')
    return `<div class="window terminal install" v-data="{ pm: $storage.get('vueleap-pm') || 'npm' }"><div class="window-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><div class="win-tabs" role="tablist" aria-label="${esc(t('install.aria'))}">${tabs}</div></div>${panels}</div>`
  }

  function demoTerminal() {
    const summaryStart = demoLines.findIndex((l) => stripAnsi(l) === 'Summary')
    const excerpt = [
      ...demoLines.slice(0, 2),
      ...ruleGroup('filters'),
      ...ruleGroup('destroy-hooks'),
      ...ruleGroup('keycode-modifiers'),
      `\x1b[2m  ${t('journey.stops')[0].more.replace('{n}', demoResult.summary.byRule.length - 3)}\x1b[22m`,
      '',
      ...demoLines.slice(summaryStart, summaryStart + 6),
    ]
    const prompt = '<span class="ps1">~/shop-front</span> <span class="d">$</span> '
    const lines = [`${prompt}npx vueleap`, ...excerpt.map(ansiToHtml), `${prompt}<span class="caret"></span>`]
    const body = lines.map((line, i) => `<span class="tl" style="--i:${i}">${line}</span>`).join('')
    return `<div class="demo" v-data="{ seen: false }" :class="{ armed: true, play: seen }" @visible="seen = true">
<div class="window terminal"><div class="window-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="panel-tab">Terminal</span><span class="panel-shell">${fileIcon('terminal')}<span>bash: shop-front</span></span></div>
<pre class="term-out" tabindex="0" aria-label="${esc(t('journey.stops')[0].terminalAria)}"><code>${body}</code></pre></div>
</div>`
  }

  // ---------------------------------------------------------------- chrome
  const LANG_BOOT =
    "<script>(function(){try{var k='vueleap:lang',s=localStorage.getItem(k);if(s)return;var l=(navigator.language||'').slice(0,2).toLowerCase();if(l==='pt'||l==='es'||l==='ja'){localStorage.setItem(k,l);location.replace(l+'/'+location.search+location.hash)}else localStorage.setItem(k,'en')}catch(e){}})();</script>"
  const CS_FORCE = readFileSync(path.join(here, 'cs-force.html'), 'utf8').trim()
  const THEME_BOOT = `<script>(function(){try{var t=localStorage.getItem('voodoo:theme');if(t&&t.charAt(0)==='"')t=JSON.parse(t);var r=document.documentElement;if(t==='light'||t==='dark'){r.setAttribute('data-theme',t);r.style.colorScheme='only '+t}}catch(e){}})();</script>`

  const hreflang = (l) => (l === 'pt' ? 'pt-BR' : l)
  function head({ slug, title, description, ld, type }) {
    const alternates = LANGS.map((l) => `<link rel="alternate" hreflang="${hreflang(l)}" href="${urlOf(l, slug)}">`).join('\n')
    const others = LANGS.filter((l) => l !== lang)
      .map((l) => `<meta property="og:locale:alternate" content="${strings(l)('lang.og')}">`)
      .join('\n')
    const i18n = {
      common: t.data.common,
      try: t.data.try,
      rules: ruleNames,
      rulesUi: t.data.rules,
      season: t.data.season,
    }
    return `<!doctype html>
<html lang="${t('lang.html')}">
<head>${CS_FORCE}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
${THEME_BOOT}
${slug === 'index.html' && lang === 'en' ? LANG_BOOT : ''}
<script src="${base}seasons.js?v=${V}"></script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${urlOf(lang, slug)}">
${alternates}
<link rel="alternate" hreflang="x-default" href="${urlOf('en', slug)}">
<meta name="author" content="Alexandre Kohler">
<meta name="theme-color" content="#e5407f">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="vueleap">
<meta property="og:locale" content="${t('lang.og')}">
${others}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${urlOf(lang, slug)}">
<meta property="og:image" content="${SITE}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t('home.sceneAlt'))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}og.png">
<meta name="twitter:image:alt" content="${esc(t('home.sceneAlt'))}">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="preload" href="${base}fonts/bagel-fat-one-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${base}fonts/lexend-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${base}fonts/fonts.css?v=${V}">
<link rel="stylesheet" href="${MONSOON_CSS}">
<link rel="stylesheet" href="${base}style.css?v=${V}">
<link rel="stylesheet" href="${base}seasons/seasons.css?v=${V}">
<script src="${VOODOO_JS}" defer></script>
<script type="application/json" id="vl-i18n">${json(i18n)}</script>
<script src="${base}site.js?v=${V}" defer></script>
${slug === 'index.html' ? `<script type="module" src="${base}live/demo.js?v=${V}"></script>\n` : ''}<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': ld })}</script>
</head>`
  }

  function langMenu(slug) {
    const items = LANGS.map((l) => {
      const s = strings(l)
      const href = `${base}${dirOf(l)}${slug === 'index.html' ? '' : slug}` || './'
      return `<li role="none"><a role="menuitem" href="${href}" hreflang="${hreflang(l)}" lang="${s('lang.html')}" data-lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${l === lang ? icon('ui-check', 'vl-ic vl-ic-xs') : '<span class="vl-ic-xs" aria-hidden="true"></span>'}${esc(s('lang.name'))}</a></li>`
    }).join('')
    return `<div class="vl-lang" v-component="vl-menu">
<button type="button" class="vl-iconbtn vl-lang-btn" aria-haspopup="true" :aria-expanded="open ? 'true' : 'false'" aria-expanded="false" aria-controls="vl-lang-list" aria-label="${esc(t('lang.current'))}" @click="toggle()" @keydown="btnKeys($event)">${icon('ui-lang')}<span class="vl-lang-code">${lang.toUpperCase()}</span>${icon('ui-down', 'vl-ic vl-ic-xs')}</button>
<ul id="vl-lang-list" class="vl-menu" role="menu" aria-label="${esc(t('lang.menu'))}" v-cloak v-show="open" @keydown="listKeys($event)">${items}</ul>
</div>`
  }

  function searchDialog() {
    const items = search
      .map(
        (e) =>
          `<a class="command-palette-item" href="${e.href}" v-show="'${searchable(e.title, e.kind, e.text)}'.includes(q.trim().toLowerCase())"><span class="hit-title">${e.title}</span><span class="hit-kind">${esc(e.kind)}</span></a>`,
      )
      .join('')
    const all = search.map((e) => `'${searchable(e.title, e.kind, e.text)}'`).join(',')
    return `<dialog class="modal modal-top search-dialog" id="search" v-ref="palette" aria-label="${esc(t('search.dialog'))}">
<div class="command-palette">
<label class="command-palette-search"><input class="command-palette-input" type="search" v-model="q" placeholder="${esc(t('search.placeholder'))}" aria-label="${esc(t('search.placeholder'))}" autocomplete="off"><button type="button" class="kbd kbd-sm search-close" @click="$refs.palette.close()" aria-label="${esc(t('search.close'))}">Esc</button></label>
<nav class="command-palette-list" aria-label="${esc(t('search.results'))}">${items}<p class="command-palette-empty" v-show="![${all}].some(t => t.includes(q.trim().toLowerCase()))" style="display:none">${t('search.empty')}</p></nav>
<p class="command-palette-footer"><span><kbd class="kbd kbd-xs">Up</kbd> <kbd class="kbd kbd-xs">Down</kbd> ${esc(t('search.move'))}</span><span><kbd class="kbd kbd-xs">Enter</kbd> ${esc(t('search.open'))}</span></p>
</div>
</dialog>`
  }

  const brand = (withVersion, size = 36) =>
    `<a class="vl-brand" href="${home}" aria-label="${esc(t('common.home'))}">${brandMark(size)}<span class="vl-word">vue<b>leap</b></span>${withVersion ? `<span class="vl-ver">v${VERSION}</span>` : ''}</a>`

  function topBar(slug, current) {
    const nav = [
      [`${home}#try`, t('nav.try'), 'try'],
      [`${home}#journey`, t('nav.journey'), 'journey'],
      [link(GUIDES[0][1]), t('nav.guide'), 'migrate'],
      [link(GUIDES[1][1]), t('nav.rules'), 'rules'],
      [link(GUIDES[2][1]), t('nav.compat'), 'compat'],
      [report, t('nav.report'), 'report'],
    ]
    const mk = (list) => list.map(([href, label, key]) => `<a class="vl-navlink" href="${href}"${current === key ? ' aria-current="page"' : ''}>${esc(label)}</a>`).join('')
    const links = mk(nav)
    const deskLinks = mk(nav.filter((n) => n[2] !== 'report'))
    return `<header class="vl-top" v-data="{ q: '' }">
<div class="vl-top-in">
${brand(true)}
<nav class="vl-nav" aria-label="${esc(t('nav.main'))}">${deskLinks}</nav>
<div class="vl-top-end">
<button type="button" class="vl-searchbtn" @click="$refs.palette.showModal()" v-hotkey="mod+k" aria-label="${esc(t('search.dialog'))}" aria-haspopup="dialog" aria-controls="search">${icon('ui-search')}<span class="vl-searchbtn-label">${esc(t('search.button'))}</span><span class="vl-kbd" aria-hidden="true"><kbd>Ctrl</kbd><kbd>K</kbd></span></button>
${langMenu(slug)}
<a class="vl-iconbtn vl-hide-sm" href="https://github.com/sponsors/kwy404" rel="noopener" aria-label="Sponsor" title="Sponsor"><svg class="vl-ic" viewBox="0 0 24 24" style="fill:#ea4aaa;stroke:none" aria-hidden="true" focusable="false"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.2 0 4 1.2 5.4 3.1 1.4-1.9 3.2-3.1 5.4-3.1 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg></a><a class="vl-iconbtn vl-hide-sm" href="${REPO}" aria-label="${esc(t('common.github'))}">${icon('brand-github')}</a>
<button type="button" class="vl-iconbtn vl-theme" v-theme-toggle aria-label="${esc(t('common.theme'))}" title="${esc(t('common.themeTitle'))}"><span class="vl-ti vl-ti-system">${icon('ui-system')}</span><span class="vl-ti vl-ti-light">${icon('ui-sun')}</span><span class="vl-ti vl-ti-dark">${icon('ui-moon')}</span></button>
<details class="vl-burger"><summary class="vl-iconbtn" aria-label="${esc(t('common.menu'))}">${icon('ui-menu')}</summary><nav class="vl-burger-panel" aria-label="${esc(t('nav.mobile'))}">${links}<a class="vl-navlink" href="${REPO}">GitHub</a><a class="vl-navlink" href="${NPM}">npm</a></nav></details>
</div>
</div>
${searchDialog()}
</header>`
  }

  function footer(guideMeta) {
    const libs = Object.fromEntries(Object.entries(LIBS).map(([k, [name, href]]) => [k, `<a href="${href}">${name}</a>`]))
    const guideLinks = GUIDES.map(([key, slug]) => `<li><a href="${link(slug)}">${esc(guideMeta[key].nav)}</a></li>`).join('')
    const more = PROJECTS.map(([name, href]) => `<li><a href="${href}">${esc(name)}</a><span>${esc(t.data.projects[name])}</span></li>`).join('')
    return `<footer class="vl-foot">
<div class="vl-verge" aria-hidden="true"></div>
<div class="vl-wrap vl-foot-grid">
<div class="vl-foot-brand">${brand(false, 40)}<p>${esc(t('footer.tagline'))}</p>
<p class="vl-made">${esc(t('footer.made'))} <a href="${AUTHOR_URL}" rel="me noopener">Alexandre Kohler</a><a class="vl-social" href="${AUTHOR_URL}" rel="me noopener" aria-label="${esc(t('footer.onGithub'))}">${icon('brand-github')}</a><a class="vl-social" href="${LINKEDIN}" rel="me noopener" aria-label="${esc(t('footer.onLinkedin'))}">${icon('brand-linkedin')}</a></p>
<p class="vl-built">${t('footer.built', { monsoon: libs.monsoon, voodoo: libs.voodoo, glyphfox: libs.glyphfox })}</p></div>
<nav aria-label="${esc(t('footer.guides'))}"><p class="vl-foot-title">${esc(t('footer.guides'))}</p><ul>${guideLinks}</ul></nav>
<nav aria-label="${esc(t('footer.project'))}"><p class="vl-foot-title">${esc(t('footer.project'))}</p><ul><li><a href="${REPO}">GitHub</a></li><li><a href="${NPM}">npm</a></li><li><a href="${report}">${esc(t('common.sampleReport'))}</a></li><li><a href="${REPO}/blob/main/CHANGELOG.md">${esc(t('common.changelog'))}</a></li><li><a href="${REPO}/issues">${esc(t('footer.issues'))}</a></li><li><a href="${REPO}/blob/main/CONTRIBUTING.md">${esc(t('footer.contributing'))}</a></li><li><a href="${base}sitemap.xml">${esc(t('footer.sitemap'))}</a></li></ul></nav>
<nav aria-label="${esc(t('footer.more'))}" class="vl-foot-more"><p class="vl-foot-title">${esc(t('footer.more'))}</p><ul>${more}</ul></nav>
</div>
<div class="vl-wrap vl-foot-bottom"><p>${esc(t('footer.bottom', { version: VERSION }))} ${esc(t('footer.made'))} <a href="${AUTHOR_URL}" rel="me noopener">Alexandre Kohler</a>.</p></div>
</footer>`
  }

  function layout({ slug, title, description, body, ld, bodyClass = '', current = '', type = 'article', guideMeta }) {
    return `${head({ slug, title, description, ld, type })}
<body class="antialiased vl-body${bodyClass ? ` ${bodyClass}` : ''}">
${sprite()}
<a class="vl-skip" href="#content">${esc(t('common.skip'))}</a>
${topBar(slug, current)}
<main id="content">
${body}
</main>
${footer(guideMeta)}
</body>
</html>
`
  }

  // ---------------------------------------------------------------- structured data
  const faqItems = t('faq.items').map(([q, a]) => [q, a.replace('{fixable}', fixable).replace('{total}', RULES.length)])
  const faqLd = {
    '@type': 'FAQPage',
    inLanguage: t('lang.html'),
    mainEntity: faqItems.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/`/g, '') } })),
  }
  const faqHtml = `<div class="vl-faq">${faqItems
    .map(([q, a], index) => `<details class="vl-qa" name="faq"${index === 0 ? ' open' : ''}><summary><span class="vl-qa-q">${esc(q)}</span><span class="vl-qa-mark" aria-hidden="true"></span></summary><div class="vl-qa-a"><p>${md(a)}</p></div></details>`)
    .join('')}</div>`
  const breadcrumb = (slug, label) => ({
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'vueleap', item: urlOf(lang) },
      { '@type': 'ListItem', position: 2, name: label, item: urlOf(lang, slug) },
    ],
  })
  const article = (slug, g) => ({
    '@type': 'TechArticle',
    headline: plain(g.h1),
    description: g.description,
    url: urlOf(lang, slug),
    mainEntityOfPage: urlOf(lang, slug),
    image: `${SITE}og.png`,
    datePublished: PUBLISHED,
    dateModified: DATE,
    inLanguage: t('lang.html'),
    author: AUTHOR,
    publisher: AUTHOR,
    isPartOf: { '@type': 'WebSite', name: 'vueleap', url: urlOf(lang) },
    about: ['Vue.js', 'Vue 3 migration'],
  })

  // ---------------------------------------------------------------- rules and flags
  const sevName = (s) => t(`rules.sev.${s}`)
  const sevBadge = (sev) => `<span class="vl-sev is-${sev}">${tally(sev)}<span>${esc(sevName(sev))}</span></span>`
  const ruleIndex = Object.fromEntries(rules.map((r) => [r.id, [r.severity, r.fixable ? 1 : 0, r.category, searchable(r.id, r.title, r.description, ...r.compatFlags)]]))
  const groups = ['template', 'script', 'style', 'dependencies']
  const ruleRows = (list) =>
    list
      .map(
        (r) =>
          `<tr id="rule-${r.id}" v-show="rowOn('${r.id}')"><td data-label="${esc(t('rules.cols.rule'))}"><code>${nb(r.id)}</code></td><td data-label="${esc(t('rules.cols.severity'))}">${sevBadge(r.severity)}</td><td data-label="${esc(t('rules.cols.changes'))}"><strong>${esc(r.title)}</strong><br><span class="vl-muted">${md(r.description)}</span></td><td data-label="${esc(t('rules.cols.flag'))}">${
            r.compatFlags.length ? r.compatFlags.map((f) => `<code>${f}</code>`).join(' ') : `<span class="vl-muted">${esc(t('common.none'))}</span>`
          }</td><td data-label="${esc(t('rules.cols.fix'))}">${r.fixable ? `<span class="vl-yes">${icon('ui-check', 'vl-ic vl-ic-xs')} ${esc(t('common.yes'))}</span>` : '<span class="vl-muted" aria-hidden="true">-</span>'}</td><td data-label="${esc(t('rules.cols.docs'))}"><a href="${r.docs}">${esc(t('common.guide'))}</a></td></tr>`,
      )
      .join('\n')
  const sevOptions = ['all', 'error', 'warning', 'info']
  const ruleTools = `<div class="vl-rules" v-component="vl-rules" data-total="${rules.length}">
<script type="application/json" id="vl-rule-index">${json(ruleIndex)}</script>
<div class="vl-filters" role="search">
<label class="vl-search">${icon('ui-search')}<input type="search" v-model="q" placeholder="${esc(t('rules.search'))}" aria-label="${esc(t('rules.searchAria'))}" autocomplete="off" spellcheck="false"></label>
<div class="vl-select">
<button type="button" class="vl-select-btn" role="combobox" aria-haspopup="listbox" aria-controls="vl-sev-list" aria-label="${esc(t('rules.listbox'))}" aria-expanded="false" :aria-expanded="open ? 'true' : 'false'" :aria-activedescendant="open ? 'vl-sev-' + keys[active] : ''" @click="toggle()" @keydown="btnKeys($event)" @blur="open = false"><span class="vl-select-label" v-text="label()">${esc(t('rules.all'))}</span>${icon('ui-down', 'vl-ic vl-ic-xs')}</button>
<ul id="vl-sev-list" class="vl-listbox" role="listbox" aria-label="${esc(t('rules.listbox'))}" v-cloak v-show="open">${sevOptions
    .map((s, i) => `<li role="option" id="vl-sev-${s}" :aria-selected="sev === '${s}' ? 'true' : 'false'" aria-selected="${s === 'all'}" :class="{ 'is-active': active === ${i} }" @mousedown.prevent="pick(${i})">${s === 'all' ? '' : tally(s)}<span>${esc(t(`rules.${s}`))}</span>${icon('ui-check', 'vl-ic vl-ic-xs vl-opt-check')}</li>`)
    .join('')}</ul>
</div>
<button type="button" class="vl-switch" role="switch" aria-checked="false" :aria-checked="fix ? 'true' : 'false'" @click="fix = !fix"><span class="vl-switch-track" aria-hidden="true"><span class="vl-switch-thumb"></span></span><span>${esc(t('rules.fixOnly'))}</span></button>
<span class="vl-count" aria-live="polite" v-text="countText()">${esc(t('rules.count', { n: rules.length, total: rules.length }))}</span>
</div>
${groups
  .map((category) => {
    const list = rules.filter((r) => r.category === category)
    return `<section class="vl-rulegroup" v-show="groupOn('${category}')"><h2>${esc(t(`rules.groups.${category}`))}</h2><div class="vl-tablewrap"><table class="vl-table"><thead><tr><th scope="col">${esc(t('rules.cols.rule'))}</th><th scope="col">${esc(t('rules.cols.severity'))}</th><th scope="col">${esc(t('rules.cols.changes'))}</th><th scope="col">${esc(t('rules.cols.flag'))}</th><th scope="col">${esc(t('rules.cols.fix'))}</th><th scope="col">${esc(t('rules.cols.docs'))}</th></tr></thead><tbody>${ruleRows(list)}</tbody></table></div></section>`
  })
  .join('\n')}
<p class="vl-empty" v-show="countOf() === 0" style="display:none">${esc(t('rules.empty'))}</p>
</div>`

  const flags = new Map()
  for (const rule of rules) for (const flag of rule.compatFlags) flags.set(flag, [...(flags.get(flag) ?? []), rule])
  const flagId = (flag) => `flag-${flag.toLowerCase().replace(/_/g, '-')}`
  const flagTable = `<div class="vl-tablewrap"><table class="vl-table vl-table-flags"><thead><tr><th scope="col">${esc(t('rules.flagCols.flag'))}</th><th scope="col">${esc(t('rules.flagCols.kind'))}</th><th scope="col">${esc(t('rules.flagCols.rules'))}</th></tr></thead><tbody>${[...flags.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(
      ([flag, list]) =>
        `<tr id="${flagId(flag)}"><td data-label="${esc(t('rules.flagCols.flag'))}"><code>${flag}</code></td><td data-label="${esc(t('rules.flagCols.kind'))}">${flag.startsWith('COMPILER_') ? `<span class="vl-tag is-compiler">${esc(t('rules.compiler'))}</span>` : `<span class="vl-tag">${esc(t('rules.runtime'))}</span>`}</td><td data-label="${esc(t('rules.flagCols.rules'))}">${list
          .map((r) => `<a href="${link(GUIDES[1][1])}#rule-${r.id}"><code>${nb(r.id)}</code></a>: ${esc(r.title)}`)
          .join('<br>')}</td></tr>`,
    )
    .join('')}</tbody></table></div>`

  // ---------------------------------------------------------------- guides
  const guideCtx = {
    code,
    compare,
    install: installTabs,
    icon,
    link,
    home,
    report,
    ruleTools,
    flagTable,
    total: RULES.length,
    fixable,
    version: VERSION,
    date: DATE,
    ...CODE,
  }
  const guideMeta = (await import(pathToFileURL(path.join(here, `guides/${lang}.mjs`)).href)).default(guideCtx)

  // Search index: the pages, the journey stops, then guide headings, rules and flags.
  addEntry(`${home}#try`, esc(t('search.tryTitle')), t('search.kinds.home'), t('search.tryText'))
  addEntry(`${home}#journey`, esc(t('search.journeyTitle')), t('search.kinds.home'), t('search.journeyText'))
  for (const [key, slug] of GUIDES) addEntry(link(slug), esc(guideMeta[key].nav), t('search.kinds.guide'), guideMeta[key].card)
  addEntry(report, esc(t('search.reportTitle')), t('search.kinds.page'), t('search.reportText'))
  STOP_IDS.forEach((id, i) => addEntry(`${home}#stop-${id}`, esc(t('journey.stopSearch', { n: i + 1, label: t('journey.labels')[i] })), t('search.kinds.journey'), t('journey.stops')[i].title))
  for (const r of rules) addEntry(`${link(GUIDES[1][1])}#rule-${r.id}`, `${r.id}: ${esc(r.title)}`, t('search.kinds.rule'), [r.description, ...r.compatFlags].join(' '))
  for (const [flag, list] of flags) addEntry(`${link(GUIDES[2][1])}#${flagId(flag)}`, flag, t('search.kinds.flag'), list.map((r) => r.id).join(' '))

  let collecting = true
  /** Stepper, header, article and previous / next for a guide page. */
  function guidePage(key, slug, g, iconName) {
    const index = GUIDES.findIndex(([k]) => k === key)
    const toc = []
    const content = g.body.replace(/<h2>([\s\S]*?)<\/h2>/g, (_all, text) => {
      const id = slugify(text) || `s${toc.length + 1}`
      toc.push([id, text])
      return `<h2 id="${id}">${text}</h2>`
    })
    if (collecting && key !== 'rules') for (const [id, text] of toc) addEntry(`${link(slug)}#${id}`, text, g.nav)
    const stones = GUIDES.map(([k, s], i) => {
      const state = i < index ? ' is-done' : i === index ? ' is-current' : ''
      return `<li class="vl-stone${state}"><a href="${link(s)}"${i === index ? ' aria-current="step"' : ''}><span class="vl-stone-sq">${i + 1}</span><span class="vl-stone-label">${esc(guideMeta[k].nav)}</span></a></li>`
    }).join('')
    const prev = GUIDES[index - 1]
    const next = GUIDES[index + 1]
    const card = (cls, href, dir, title, text, rel = '') =>
      `<a class="vl-pager-card${cls ? ` ${cls}` : ''}" href="${href}"${rel ? ` rel="${rel}"` : ''}><span class="vl-pager-dir">${dir}</span><span class="vl-pager-title">${esc(title)}</span><span class="vl-pager-text">${esc(text)}</span></a>`
    const pager = `<nav class="vl-pager" aria-label="${esc(t('guides.pager'))}">
${prev ? card('', link(prev[1]), `${icon('ui-back', 'vl-ic vl-ic-sm')} ${esc(t('guides.prev'))}`, guideMeta[prev[0]].nav, guideMeta[prev[0]].card, 'prev') : card('', `${home}#try`, `${icon('ui-back', 'vl-ic vl-ic-sm')} ${esc(t('guides.home'))}`, t('guides.homeTitle'), t('guides.homeText'))}
${next ? card('is-next', link(next[1]), `${esc(t('guides.next'))} ${icon('ui-arrow', 'vl-ic vl-ic-sm')}`, guideMeta[next[0]].nav, guideMeta[next[0]].card, 'next') : card('is-next', report, `${esc(t('guides.seeRun'))} ${icon('ui-arrow', 'vl-ic vl-ic-sm')}`, t('common.sampleReport'), t('guides.reportText'))}
</nav>`
    const body = `<div class="vl-stepbar"><nav class="vl-stepbar-in" aria-label="${esc(t('guides.stepper'))}"><ol class="vl-stones">${stones}</ol></nav></div>
<header class="vl-guide-head">
<nav aria-label="${esc(t('guides.breadcrumb'))}"><ol class="vl-crumbs"><li><a href="${home}">vueleap</a></li><li><a href="${home}#guides">${esc(t('guides.kicker'))}</a></li><li><span aria-current="page">${esc(g.nav)}</span></li></ol></nav>
<div class="vl-guide-title"><span class="vl-guide-ic">${icon(iconName, 'vl-ic vl-ic-lg')}</span><div><p class="vl-kicker">${esc(t('guides.of', { n: index + 1, total: GUIDES.length }))}</p><h1>${g.h1}</h1></div></div>
<p class="vl-lede">${g.lede}</p>
${g.meta ? `<p class="vl-meta">${g.meta}</p>` : `<p class="vl-meta">${esc(t('guides.updated', { date: DATE }))}</p>`}
${toc.length ? `<nav class="vl-onpage" aria-label="${esc(t('guides.onPage'))}"><span class="vl-onpage-label">${esc(t('guides.onPage'))}</span>${toc.map(([id, text]) => `<a href="#${id}">${text}</a>`).join('')}</nav>` : ''}
</header>
<div class="vl-guide-body${key === 'rules' ? ' is-wide' : ''}">
<article class="vl-prose">
${content}
</article>
${pager}
</div>`
    return layout({
      slug,
      title: g.title,
      description: g.description,
      body,
      current: key,
      guideMeta,
      ld: [article(slug, g), breadcrumb(slug, g.nav)],
    })
  }

  // ---------------------------------------------------------------- home
  function homePage() {
    const s = demoResult.summary
    const stops = t('journey.stops')
    const labels = t('journey.labels')
    const first = liveExamples[0]
    const T = t.data.try
    const firstOutMarks = first.result.changes.map((r) => ({ s: r.start, e: r.end, c: 'mk-new', t: T.rewritten }))
    const liveData = json({
      examples: liveExamples.map(({ id, label, filename, code: c, result }) => ({ id, label, filename, code: c, result })),
      icons: Object.fromEntries(['vue', 'js', 'ts', 'css'].map((k) => [k, fileIcon(k)])),
    })
    const live = `<div class="live" id="try" data-live>
<div class="live-top">
<div class="live-examples" role="group" aria-label="${esc(T.exampleList)}"><span class="live-label">${esc(T.examples)}</span>${liveExamples
      .map((ex, i) => `<button type="button" class="live-ex" data-ex="${i}" aria-pressed="${i === 0}">${fileIcon(ex.filename)}${esc(T.examplesByKey[ex.id])}</button>`)
      .join('')}</div>
<p class="live-status" data-status data-state="idle" aria-live="polite">${esc(T.idle)}</p>
</div>
<div class="live-grid">
<div class="window live-pane is-in">
<span class="live-plate"><b>${esc(T.start)}</b></span>
<div class="window-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="win-tab is-static"><span class="ed-ic" data-icon-in>${fileIcon(first.filename)}</span><span data-name-in>${esc(first.filename)}</span></span><span class="live-side">${esc(T.vue2)}</span><button type="button" class="code-copy" data-clear>${esc(T.clear)}</button></div>
<div class="ed"><pre class="ed-gutter" aria-hidden="true" data-gut-in>${gutter(first.code)}</pre><div class="ed-code"><pre class="ed-hl" aria-hidden="true" data-hl-in>${render(first.code, kindOf(first.filename), findingMarks(first.code, first.result.input, (f) => ruleNames[f.ruleId] || f.message))}</pre><textarea class="ed-input" data-input spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="${esc(T.inputAria)}">${esc(first.code)}</textarea></div></div>
</div>
<div class="live-hop" data-hop aria-hidden="true"><span class="hop-arc"></span><span class="hop-pebble"></span></div>
<div class="window live-pane is-out">
<span class="live-plate is-heaven"><b>${esc(T.heaven)}</b></span>
<div class="window-bar"><span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="win-tab is-static"><span class="ed-ic" data-icon-out>${fileIcon(first.filename)}</span><span data-name-out>${esc(first.filename)}</span></span><span class="live-side is-3">${esc(T.vue3)}</span><button type="button" class="code-copy" data-copy aria-label="${esc(T.copyAria)}"><svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path fill="currentColor" d="M4 4V1.5A1.5 1.5 0 0 1 5.5 0h7A1.5 1.5 0 0 1 14 1.5v9a1.5 1.5 0 0 1-1.5 1.5H10v2.5A1.5 1.5 0 0 1 8.5 16h-7A1.5 1.5 0 0 1 0 14.5v-9A1.5 1.5 0 0 1 1.5 4H4Zm1.5 0h3A1.5 1.5 0 0 1 10 5.5v5h2.5V1.5h-7V4Zm-4 1.5v9h7v-9h-7Z"/></svg><span>${esc(t('common.copy'))}</span></button></div>
<div class="ed"><pre class="ed-gutter" aria-hidden="true" data-gut-out>${gutter(first.result.code)}</pre><div class="ed-code"><span class="ed-flash" data-flash aria-hidden="true"></span><pre class="ed-hl is-out" data-hl-out tabindex="0" aria-label="${esc(T.outputAria)}">${render(first.result.code, kindOf(first.filename), [...firstOutMarks, ...findingMarks(first.result.code, first.result.remaining, (f) => ruleNames[f.ruleId] || f.message)])}</pre></div></div>
</div>
</div>
<p class="live-legend" aria-hidden="true"><span><i class="lg-new"></i>${esc(T.legendNew)}</span><span><i class="lg-left"></i>${esc(T.legendLeft)}</span></p>
<div class="live-report" data-report aria-live="polite">${reportHtml(first.result, false, T, ruleNames, t('common.guide'))}</div>
<script type="application/json" id="live-data">${liveData}</script>
</div>`

    // Square 2: what the report says, as a compact chart of the sample app.
    const J = stops[1]
    const topRules = s.byRule.slice(0, 6)
    const maxCount = Math.max(...topRules.map((r) => r.count))
    const reportCard = `<div class="vl-report reveal">
<div class="vl-report-top">${icon('report', 'vl-ic vl-ic-lg')}<div><b>shop-front</b><span>${esc(J.scanned.replace('{n}', s.filesScanned))}</span></div></div>
<dl class="vl-report-stats"><div><dt>${esc(J.findings)}</dt><dd>${s.total}</dd></div><div><dt>${esc(J.errors)}</dt><dd class="t-error">${s.error}</dd></div><div><dt>${esc(J.warnings)}</dt><dd class="t-warning">${s.warning}</dd></div><div><dt>${esc(J.fixable)}</dt><dd class="t-fix">${s.fixable}</dd></div></dl>
<ul class="vl-bars" aria-label="${esc(J.barsAria)}">${topRules
      .map(
        (r, i) =>
          `<li style="--w:${(r.count / maxCount).toFixed(3)};--i:${i}"><span class="vl-bar-name"><span class="sev-dot sev-${r.severity}" aria-hidden="true"></span><code>${nb(r.ruleId)}</code></span><span class="vl-bar"><i></i></span><span class="vl-bar-count">${r.count}</span></li>`,
      )
      .join('')}</ul>
<p class="vl-report-more"><a href="${report}">${esc(J.open)} ${icon('ui-arrow', 'vl-ic vl-ic-sm')}</a></p>
</div>`

    // Square 3: part of the real --fix preview on the sample app.
    const fixFiles = ['src/components/ProductList.vue', 'src/directives/tooltip.js']
    const fixDiff = fixPlan
      .filter((x) => fixFiles.includes(x.file))
      .map((x) => x.diff.split('\n').filter((line) => !line.startsWith('=====')).join('\n').trim())
      .join('\n\n')
    const fixedFindings = fixPlan.reduce((n, x) => n + x.count, 0)

    // Square 4: the generated compat config.
    const compatOutput = compatSnippet(demoResult.compat)
    const mainJs = (/\/\/ main\.js[\s\S]*?(?=\/\/ vite\.config\.js)/.exec(compatOutput)?.[0] ?? '').trim()
    const flagCount = demoResult.compat.runtime.length + demoResult.compat.compiler.length
    const flagCloud = [...demoResult.compat.runtime.map((f) => [f, 'runtime']), ...demoResult.compat.compiler.map((f) => [f, 'compiler'])]
      .map(([f, kind], i) => `<span class="vl-flag${kind === 'compiler' ? ' is-compiler' : ''}" style="--i:${i}">${nb(f)}</span>`)
      .join('')

    // Square 5: the migration checklist, saved in localStorage by v-persist.
    const CH = t('journey.checklist')
    const IDS = [['scan-run', 'scan-deps'], ['und-read', 'und-plan'], ['fix-preview', 'fix-write', 'fix-rest'], ['compat-tooling', 'compat-install'], ['ship-eco', 'ship-drop', 'ship-ci']]
    const CMDS = [['npx vueleap --html report.html', ''], ['', ''], ['npx vueleap --fix', 'npx vueleap --fix --write', ''], ['', 'npx vueleap --compat'], ['', '', 'npx vueleap --fail-on error']]
    const taskCount = CH.groups.flat().length
    const checklist = `<div class="vl-check reveal" v-data="{ done: [] }" v-persist="vueleap-journey">
<div class="vl-check-head">
<div class="vl-check-count"><b v-text="done.length">0</b><span>${esc(CH.count.replace('{n}', taskCount))}</span></div>
<progress class="vl-progress" max="${taskCount}" value="0" :value="done.length" aria-label="${esc(CH.progress)}">0 / ${taskCount}</progress>
<button type="button" class="vl-btn vl-btn-ghost vl-btn-sm" @click="done = []" :disabled="done.length === 0">${icon('ui-reset', 'vl-ic vl-ic-sm')} ${esc(CH.reset)}</button>
</div>
<div class="vl-landed" v-show="done.length === ${taskCount}" style="display:none">${heavenCloud()}<div><b>${esc(CH.landedTitle)}</b><span>${esc(CH.landedText)}</span></div></div>
<div class="vl-check-groups">${CH.groups
      .map(
        (items, i) =>
          `<fieldset class="vl-check-group"><legend><span class="vl-sqnum-sm">${i + 1}</span><span class="vl-legend-text">${esc(labels[i])}</span></legend>${items
            .map(
              (text, k) =>
                `<label class="vl-item"><input type="checkbox" value="${IDS[i][k]}" v-model="done"><span class="vl-box" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span><span class="vl-item-text">${esc(text)}${CMDS[i][k] ? `<code>${esc(CMDS[i][k])}</code>` : ''}</span></label>`,
            )
            .join('')}</fieldset>`,
      )
      .join('')}</div>
<p class="vl-check-note">${icon('ui-check', 'vl-ic vl-ic-sm')} ${esc(CH.saved)}</p>
</div>`

    // The grid that runs down the page: squares 1, 2, 3 and 4 side by side, 5, HEAVEN.
    const cell = (i) =>
      `<li class="vl-cell c${i + 1}" data-stop="${i}"><a href="#stop-${STOP_IDS[i]}"><span class="vl-cellnum">${i + 1}</span><span class="vl-celllabel">${esc(labels[i])}</span></a></li>`
    const grid = `<nav class="vl-route" aria-label="${esc(t('journey.route'))}"><div class="vl-route-in"><ol class="vl-grid">${[0, 1, 2, 3, 4].map(cell).join('')}<li class="vl-cell vl-cell-heaven" aria-hidden="true"><span class="vl-cellnum">${esc(t('hero.heaven'))}</span></li></ol><span class="vl-route-hop" aria-hidden="true">${hop('vl-hop-svg', [88, 66])}</span></div></nav>`
    const stop = (i, text, visual) => {
      const id = STOP_IDS[i]
      return `<section class="vl-stop" id="stop-${id}" aria-labelledby="stop-${id}-title">
<div class="vl-stop-copy reveal"><p class="vl-kicker"><span class="vl-sqnum-sm">${i + 1}</span>${esc(t('journey.stopKicker', { n: i + 1, label: labels[i] }))}</p><h2 id="stop-${id}-title">${esc(stops[i].title)}</h2>${text}</div>
<div class="vl-stop-visual">${visual}</div>
</section>`
    }
    const fill = (s, vars) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m))

    const heroSquares = [1, 2, 3, 4, 5, 6].map((n) => {
      const label = n === 6 ? t('hero.heaven') : t('hero.squareLabel', { n })
      return `<button type="button" class="vl-hopto" data-to="${n}" aria-label="${esc(label)}">${n === 6 ? esc(t('hero.heaven')) : n}</button>`
    })
    const heroTitle = `<h1 id="hero-title"><span class="vl-h1a">${esc(t('hero.titleA'))}</span> <span class="vl-leap">${esc(t('hero.titleB'))}</span></h1>`
    const page = `<section class="vl-hero" aria-labelledby="hero-title">
<span class="season-accent" aria-hidden="true"></span>
<div class="vl-hero-in vl-wrap">
<div class="vl-hero-copy">
<p class="vl-kicker vl-kicker-hand">${esc(t('hero.kicker'))}</p>
${heroTitle}
<p class="vl-hero-lead">${esc(t('hero.lead'))}</p>
<div class="vl-hero-cta"><a class="vl-btn vl-btn-primary" href="#try">${esc(t('nav.try'))} ${icon('ui-arrow', 'vl-ic vl-ic-sm')}</a><a class="vl-btn" href="${link(GUIDES[0][1])}">${esc(t('hero.ctaGuide'))}</a></div>
<p class="vl-hint">${esc(t('hero.hint'))}</p>
</div>
<div class="vl-hero-visual">
${courtScene({ start: t('hero.start'), heaven: t('hero.heaven'), alt: t('home.sceneAlt') })}
<div class="vl-hopto-row" role="group" aria-label="${esc(t('hero.sceneAria'))}">${heroSquares.join('')}</div>
<span class="season-mascot" role="img" aria-label="${esc(t('hero.season'))}"></span><span class="season-icons" aria-hidden="true"><i></i><i></i><i></i></span>
</div>
</div>
${crack()}
<div class="vl-wrap">${live}</div>
<div class="vl-wrap vl-run">
<div class="vl-run-copy"><h2>${esc(t('hero.runTitle'))}</h2><p>${t('hero.runText')}</p><div class="vl-hero-cta"><a class="vl-btn vl-btn-primary" href="#journey">${esc(t('hero.ctaJourney'))} ${icon('ui-arrow', 'vl-ic vl-ic-sm')}</a><a class="vl-btn" href="${link(GUIDES[0][1])}">${esc(t('hero.ctaGuide'))}</a></div></div>
${installTabs('hero')}
</div>
</section>

<div class="vl-journey vl-wrap" id="journey">
<div class="vl-journey-head"><p class="vl-kicker vl-kicker-hand">${esc(t('journey.kicker'))}</p><h2>${esc(t('journey.title'))}</h2><p>${esc(t('journey.lead'))}</p></div>
<div class="vl-journey-body">
${grid}
<div class="vl-stops">

${stop(0, stops[0].text, demoTerminal())}

${stop(1, fill(stops[1].text, { total: s.total, files: s.filesWithFindings, score: demoResult.effort.score, level: t(`journey.levels.${levelKey}`) }) + code('bash', 'npx vueleap --html report.html'), reportCard)}

${stop(2, fill(stops[2].text, { fixed: fixedFindings, files: fixPlan.length }) + code('bash', `npx vueleap --fix           # ${stops[2].preview}\nnpx vueleap --fix --write   # ${stops[2].apply}`), `<div class="reveal">${code('diff', fixDiff, 'npx vueleap --fix')}</div>`)}

${stop(3, fill(stops[3].text, { link: link(GUIDES[2][1]) }) + `<div class="vl-flagcard reveal"><p class="vl-flagcount"><b>${flagCount}</b><span>${esc(stops[3].flagsFor)}<small>${esc(fill(stops[3].split, { runtime: demoResult.compat.runtime.length, compiler: demoResult.compat.compiler.length }))}</small></span></p><div class="vl-flagcloud">${flagCloud}</div><p class="vl-flaggoal">${icon('ship', 'vl-ic')} ${esc(stops[3].goal)}</p></div>`, `<div class="reveal">${code('js', `// ${stops[3].generated}\n${mainJs.replace(/^\/\/ main\.js.*\n/, '')}`, 'main.js')}</div>`)}

${stop(4, stops[4].text + code('yaml', '# .github/workflows/vue3.yml\nname: Vue 3 guard\non: [push, pull_request]\njobs:\n  vueleap:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v7\n      - run: npx vueleap --fail-on error', 'vue3.yml'), checklist)}

</div>
</div>
</div>

${crack()}
<section class="vl-guides vl-wrap" id="guides" aria-labelledby="guides-title">
<div class="vl-section-head"><p class="vl-kicker vl-kicker-hand">${esc(t('guides.kicker'))}</p><h2 id="guides-title">${esc(t('guides.title'))}</h2></div>
<div class="vl-guide-grid">${GUIDES.map(([key, slug, ic], i) => `<a class="vl-guide-card" href="${link(slug)}"><span class="vl-guide-sq">${i + 1}</span><span class="vl-guide-card-ic">${icon(ic, 'vl-ic vl-ic-lg')}</span><strong>${esc(guideMeta[key].nav)}</strong><span>${esc(guideMeta[key].card)}</span><span class="vl-guide-go">${esc(t('guides.go'))} ${icon('ui-arrow', 'vl-ic vl-ic-sm')}</span></a>`).join('')}</div>
</section>

<section class="vl-faqsec vl-wrap" id="faq" aria-labelledby="faq-title">
<div class="vl-faq-grid">
<div class="vl-section-head"><p class="vl-kicker vl-kicker-hand">${esc(t('faq.kicker'))}</p><h2 id="faq-title">${esc(t('faq.title'))}</h2><p>${t('faq.more', { link: `${REPO}/issues` })}</p></div>
${faqHtml}
</div>
</section>`
    return layout({
      slug: 'index.html',
      title: t('home.title'),
      description: t('home.description'),
      body: page,
      bodyClass: 'is-home',
      type: 'website',
      guideMeta,
      ld: [
        {
          '@type': 'SoftwareApplication',
          name: 'vueleap',
          alternateName: 'vue2to3',
          description: t('home.description'),
          applicationCategory: 'DeveloperApplication',
          operatingSystem: 'Windows, macOS, Linux',
          softwareVersion: VERSION,
          url: urlOf(lang),
          inLanguage: t('lang.html'),
          downloadUrl: NPM,
          codeRepository: REPO,
          license: 'https://opensource.org/licenses/MIT',
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          author: AUTHOR,
          image: `${SITE}og.png`,
        },
        { '@type': 'WebSite', name: 'vueleap', url: urlOf(lang), inLanguage: t('lang.html'), author: AUTHOR },
        faqLd,
      ],
    })
  }

  // ---------------------------------------------------------------- write
  const out = path.join(docs, dirOf(lang))
  await fs.mkdir(out, { recursive: true })
  // First pass: the guide headings join the search index. Second pass: every
  // page is written with the complete palette.
  for (const [key, slug, ic] of GUIDES) guidePage(key, slug, guideMeta[key], ic)
  collecting = false
  for (const [key, slug, ic] of GUIDES) await fs.writeFile(path.join(out, slug), guidePage(key, slug, guideMeta[key], ic))
  await fs.writeFile(path.join(out, 'index.html'), homePage())
  return { lang, t, guideMeta }
}

// ------------------------------------------------------------ 404, sitemap, static files
async function write404(built) {
  const all = Object.fromEntries(built.map((b) => [b.lang, b.t.data]))
  const en = built.find((b) => b.lang === 'en')
  const t = en.t
  const cards = GUIDES.map(([key, slug, ic], i) => {
    return `<a class="vl-guide-card" href="/vueleap/${slug}"><span class="vl-guide-sq">${i + 1}</span><span class="vl-guide-card-ic">${icon(ic, 'vl-ic vl-ic-lg')}</span><strong data-i18n-nav="${key}">${esc(en.guideMeta[key].nav)}</strong><span data-i18n-card="${key}">${esc(en.guideMeta[key].card)}</span></a>`
  }).join('')
  const copy = Object.fromEntries(
    LANGS.map((l) => [l, { title: all[l].lost.title, h1: all[l].lost.h1, lead: all[l].lost.lead, back: all[l].lost.back, alt: all[l].lost.alt, nav: Object.fromEntries(GUIDES.map(([k]) => [k, built.find((b) => b.lang === l).guideMeta[k].nav])), card: Object.fromEntries(GUIDES.map(([k]) => [k, built.find((b) => b.lang === l).guideMeta[k].card])), skip: all[l].common.skip, home: all[l].common.home, theme: all[l].common.theme, themeTitle: all[l].common.themeTitle }]),
  )
  const brandHtml = `<a class="vl-brand" href="/vueleap/" aria-label="${esc(t('common.home'))}" data-i18n-aria="home">${brandMark(36)}<span class="vl-word">vue<b>leap</b></span></a>`
  const page = `<!doctype html>
<html lang="en">
<head>${readFileSync(path.join(here, 'cs-force.html'), 'utf8').trim()}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<script>(function(){try{var t=localStorage.getItem('voodoo:theme');if(t&&t.charAt(0)==='"')t=JSON.parse(t);var r=document.documentElement;if(t==='light'||t==='dark'){r.setAttribute('data-theme',t);r.style.colorScheme='only '+t}}catch(e){}})();</script>
<title>${esc(t('lost.title'))}</title>
<meta name="description" content="${esc(t('lost.description'))}">
<meta name="robots" content="noindex">
<link rel="icon" href="/vueleap/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/vueleap/fonts/fonts.css?v=${V}">
<link rel="stylesheet" href="${MONSOON_CSS}">
<link rel="stylesheet" href="/vueleap/style.css?v=${V}">
<script src="${VOODOO_JS}" defer></script>
<script type="application/json" id="vl-404">${json(copy)}</script>
<script src="/vueleap/lost.js?v=${V}" defer></script>
</head>
<body class="antialiased vl-body is-lost">
${sprite()}
<a class="vl-skip" href="#content" data-i18n="skip">${esc(t('common.skip'))}</a>
<header class="vl-top"><div class="vl-top-in">${brandHtml}<div class="vl-top-end"><button type="button" class="vl-iconbtn vl-theme" v-theme-toggle aria-label="${esc(t('common.theme'))}" title="${esc(t('common.themeTitle'))}" data-i18n-aria="theme"><span class="vl-ti vl-ti-system">${icon('ui-system')}</span><span class="vl-ti vl-ti-light">${icon('ui-sun')}</span><span class="vl-ti vl-ti-dark">${icon('ui-moon')}</span></button></div></div></header>
<main id="content"><section class="vl-lost vl-wrap">
<div class="vl-lost-art-wrap" data-lost-art>${lostScene(t('lost.alt'))}</div>
<p class="vl-kicker vl-kicker-hand">404</p><h1 data-i18n="h1">${esc(t('lost.h1'))}</h1><p class="vl-lost-lead" data-i18n="lead">${esc(t('lost.lead'))}</p>
<div class="vl-guide-grid">${cards}</div>
<p class="vl-lost-cta"><a class="vl-btn vl-btn-primary" href="/vueleap/">${icon('ui-back', 'vl-ic vl-ic-sm')} <span data-i18n="back">${esc(t('lost.back'))}</span></a></p>
</section></main>
</body>
</html>
`
  await fs.writeFile(path.join(docs, '404.html'), page)
}

async function writeStatic(built) {
  await fs.mkdir(path.join(docs, 'icons'), { recursive: true })
  const urls = []
  for (const [, slug] of [['index', 'index.html'], ...GUIDES.map(([k, s]) => [k, s])]) {
    const alts = LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l === 'pt' ? 'pt-BR' : l}" href="${urlOf(l, slug)}"/>`).join('\n') + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${urlOf('en', slug)}"/>`
    for (const l of LANGS) urls.push({ loc: urlOf(l, slug), alts, home: slug === 'index.html' && l === 'en' })
  }
  urls.push({ loc: `${SITE}report-example.html`, alts: '', home: false })
  await fs.writeFile(
    path.join(docs, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${DATE}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${u.home ? '1.0' : '0.8'}</priority>${u.alts ? `\n${u.alts}` : ''}\n  </url>`).join('\n')}
</urlset>
`,
  )
  await fs.writeFile(path.join(docs, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`)
  await fs.writeFile(path.join(docs, '.nojekyll'), '')
  for (const file of ['favicon.svg', 'report.png']) await fs.copyFile(path.join(root, 'assets', file), path.join(docs, file)).catch(() => {})
  // Seasonal themes: the art as drawn by scripts/season-art.mjs, the scripts minified.
  const seasonsSrc = path.join(root, 'assets/seasons')
  await fs.rm(path.join(docs, 'seasons'), { recursive: true, force: true })
  await fs.mkdir(path.join(docs, 'seasons'), { recursive: true })
  for (const entry of await fs.readdir(seasonsSrc, { withFileTypes: true })) {
    if (entry.isDirectory()) await fs.cp(path.join(seasonsSrc, entry.name), path.join(docs, 'seasons', entry.name), { recursive: true })
  }
  await fs.copyFile(path.join(seasonsSrc, 'seasons.css'), path.join(docs, 'seasons/seasons.css'))
  const minify = async (file) => (await transformWithEsbuild(await fs.readFile(path.join(seasonsSrc, file), 'utf8'), file, { minify: true, target: 'es2015', loader: 'js' })).code
  await fs.writeFile(path.join(docs, 'seasons.js'), await minify('seasons.js'))
  await fs.writeFile(path.join(docs, 'seasons/fx.js'), await minify('fx.js'))
  for (const f of ['demo.js', 'view.js']) {
    const file = path.join(docs, 'live', f)
    await fs.writeFile(file, stampImports(await fs.readFile(file, 'utf8')))
  }
  void built
}

const built = []
for (const lang of LANGS) built.push(await buildLanguage(lang))
await write404(built)
await writeStatic(built)
console.log(`${LANGS.length * (GUIDES.length + 1)} pages in ${LANGS.length} languages, 404, sitemap and robots written`)
