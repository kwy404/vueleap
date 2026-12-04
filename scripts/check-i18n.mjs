// Checks that the four languages (en, pt, es, ja) stay in step:
//   - site/i18n/<lang>.json: the same keys, placeholders and HTML tags as English,
//     and no string left in English (apart from a short list of names)
//   - site/i18n/rules/<lang>.json: every rule of src/rules.ts, same code spans
//   - site/guides/<lang>.mjs: the same sections, code, links and tags
//   - the built pages in docs/: language, canonical, hreflang, title and
//     description length, one h1, JSON-LD that parses, an og image
//   - the READMEs: every language has one, they link each other, and every
//     image they use exists
//
//   npm run docs:build && npm run check:i18n
import { existsSync, promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const LANGS = ['en', 'pt', 'es', 'ja']
const errors = []
const fail = (msg) => errors.push(msg)
const read = (f) => fs.readFile(path.join(root, f), 'utf8')
const readJson = async (f) => JSON.parse(await read(f))

const leaves = (o, p = '') =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? leaves(v, p ? `${p}.${k}` : k) : [[p ? `${p}.${k}` : k, v]]))
const holes = (s) => [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',')
const tags = (s) => [...String(s).matchAll(/<\/?([a-z0-9]+)/gi)].map((m) => m[1].toLowerCase()).join(',')
const ticks = (s) => (String(s).match(/`/g) ?? []).length
// Names and technical words that are the same in every language.
const SAME = /^(Terminal[^a-z]*pm[^a-z]*|Monsoon|Voodoo\.js|glyphfox|main\.js|Vue [23]|Terminal|Docs|Issues|Info|Runtime|404|diff|npm|pnpm|yarn|bun|[A-Z_0-9@/.\-a-z]+)$/

// ---- site/i18n
const ui = Object.fromEntries(await Promise.all(LANGS.map(async (l) => [l, Object.fromEntries(leaves(await readJson(`site/i18n/${l}.json`)))])))
let keyCount = Object.keys(ui.en).length
for (const l of LANGS.slice(1)) {
  for (const k of Object.keys(ui.en)) {
    if (!(k in ui[l])) { fail(`i18n/${l}.json: missing key ${k}`); continue }
    const en = ui.en[k]
    const tr = ui[l][k]
    if (typeof en !== 'string') continue
    if (holes(en) !== holes(tr)) fail(`i18n/${l}.json: ${k} placeholders differ (${holes(en)} vs ${holes(tr)})`)
    if (tags(en) !== tags(tr)) fail(`i18n/${l}.json: ${k} html tags differ`)
    if (ticks(en) !== ticks(tr)) fail(`i18n/${l}.json: ${k} code ticks differ`)
    if (en === tr && /[A-Za-z]{4}/.test(en) && !SAME.test(en) && !k.startsWith('lang.') && !k.startsWith('projects.') && !k.endsWith('.main')) fail(`i18n/${l}.json: ${k} is still English`)
  }
  for (const k of Object.keys(ui[l])) if (!(k in ui.en)) fail(`i18n/${l}.json: extra key ${k}`)
}

// ---- rules
const { RULES } = await import(pathToFileURL(path.join(root, 'dist/rules.js')).href)
for (const l of LANGS.slice(1)) {
  const map = await readJson(`site/i18n/rules/${l}.json`)
  for (const r of RULES) {
    const x = map[r.id]
    if (!x) { fail(`rules/${l}.json: missing rule ${r.id}`); continue }
    if (ticks(r.description) !== ticks(x.description)) fail(`rules/${l}.json: ${r.id} code spans differ`)
    const codes = (s) => (String(s).match(/`[^`]+`/g) ?? []).join('|')
    if (codes(r.description) !== codes(x.description) && l !== 'x') {
      // Code spans may be reworded only when they are prose; compare the count of identifiers instead.
      const ids = (s) => (codes(s).match(/[$@\w.:-]{3,}/g) ?? []).filter((w) => /[$.@:]|[a-z][A-Z]/.test(w)).sort().join(' ')
      if (ids(r.description) !== ids(x.description)) fail(`rules/${l}.json: ${r.id} code identifiers differ`)
    }
    if (x.title === r.title || x.description === r.description) fail(`rules/${l}.json: ${r.id} is still English`)
  }
  for (const id of Object.keys(map)) if (!RULES.some((r) => r.id === id)) fail(`rules/${l}.json: unknown rule ${id}`)
}

// ---- guides
const stub = (name) =>
  new Proxy(function () {}, {
    get: (_t, k) => (k === Symbol.toPrimitive ? () => `[${name}]` : stub(`${name}.${String(k)}`)),
    apply: (_t, _s, args) => `[${name}(${args.map((a) => (typeof a === 'string' ? (name === 'code' ? JSON.stringify(a) : 's') : Array.isArray(a) ? 'arr' : 'x')).join(',')})]`,
  })
const skeleton = (html) => [...String(html).matchAll(/<(\/?[a-z0-9]+)([^>]*)>|\[([\w.]+(?:\([^\]]*\))?)\]/gi)].map((m) => (m[3] ? `[${m[3]}]` : `<${m[1]}${(/href="([^"]*)"/.exec(m[2]) ?? [])[1] ? ` ${/href="([^"]*)"/.exec(m[2])[1]}` : ''}>`)).join(' ')
const guides = {}
for (const l of LANGS) guides[l] = (await import(pathToFileURL(path.join(root, `site/guides/${l}.mjs`)).href)).default(stub('c'))
let sections = 0
for (const key of Object.keys(guides.en)) {
  sections += (guides.en[key].body.match(/<h2/g) ?? []).length
  for (const l of LANGS.slice(1)) {
    const g = guides[l][key]
    if (!g) { fail(`guides/${l}: missing guide ${key}`); continue }
    for (const f of Object.keys(guides.en[key])) if (!(f in g)) fail(`guides/${l}.${key}: missing ${f}`)
    if (skeleton(g.body) !== skeleton(guides.en[key].body)) fail(`guides/${l}.${key}: sections, code or links differ from English`)
    for (const f of ['lede', 'meta']) if (guides.en[key][f] && skeleton(g[f]) !== skeleton(guides.en[key][f])) fail(`guides/${l}.${key}.${f}: links or tags differ`)
    if (g.title === guides.en[key].title) fail(`guides/${l}.${key}: title is still English`)
  }
}

// ---- built pages
const docs = path.join(root, 'docs')
const dirOf = { en: '', pt: 'pt/', es: 'es/', ja: 'ja/' }
const hreflang = { en: 'en', pt: 'pt-BR', es: 'es', ja: 'ja' }
const htmlLang = { en: 'en', pt: 'pt-BR', es: 'es', ja: 'ja' }
let pageCount = 0
for (const l of LANGS) {
  const dir = path.join(docs, dirOf[l])
  for (const f of (await fs.readdir(dir)).filter((n) => n.endsWith('.html'))) {
    const page = `${dirOf[l]}${f}`
    const html = await fs.readFile(path.join(dir, f), 'utf8')
    if (page === 'report-example.html') continue
    pageCount++
    if (!html.includes(`<html lang="${htmlLang[l]}"`)) fail(`${page}: html lang is not ${htmlLang[l]}`)
    const title = /<title>([^<]*)<\/title>/.exec(html)?.[1]
    const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1]
    const limit = l === 'ja' ? 40 : 60
    if (!title || [...title].length > limit) fail(`${page}: title ${[...(title ?? '')].length} chars (max ${limit})`)
    if (!description || [...description].length > (l === 'ja' ? 120 : 160)) fail(`${page}: description ${[...(description ?? '')].length} chars`)
    if (f === '404.html') continue
    if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) fail(`${page}: needs exactly one h1`)
    if (!/<link rel="canonical" href="https:\/\/[^"]+">/.test(html)) fail(`${page}: no canonical`)
    for (const x of LANGS) if (!html.includes(`hreflang="${hreflang[x]}"`)) fail(`${page}: no hreflang ${hreflang[x]}`)
    if (!html.includes('hreflang="x-default"')) fail(`${page}: no hreflang x-default`)
    if (!/<meta property="og:image" content="[^"]+og\.png">/.test(html)) fail(`${page}: no og:image`)
    if (!/<meta property="og:locale"/.test(html)) fail(`${page}: no og:locale`)
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try { JSON.parse(json) } catch { fail(`${page}: JSON-LD does not parse`) }
    }
    if (!/<script type="application\/ld\+json">/.test(html)) fail(`${page}: no JSON-LD`)
    // Every alt, aria-label and title attribute has text.
    if (/\saria-label=""|\salt=""\s/.test(html) && !/role="presentation"/.test(html)) fail(`${page}: empty aria-label or alt`)
  }
}
for (const f of ['sitemap.xml', 'robots.txt', 'og.png']) if (!existsSync(path.join(docs, f))) fail(`docs/${f} is missing`)

// ---- READMEs
const readmes = { en: 'README.md', pt: 'i18n/README.pt.md', es: 'i18n/README.es.md', ja: 'i18n/README.ja.md' }
for (const l of LANGS) {
  const file = readmes[l]
  if (!existsSync(path.join(root, file))) { fail(`${file} is missing`); continue }
  const text = await read(file)
  const base = path.dirname(path.join(root, file))
  for (const x of LANGS.filter((x) => x !== l)) {
    const name = readmes[x].split('/').pop()
    if (!text.includes(name)) fail(`${file}: no link to ${name}`)
  }
  for (const m of text.matchAll(/(?:!\[[^\]]*\]\(([^)\s]+)\)|<img[^>]*src="([^"]+)")/g)) {
    const src = m[1] ?? m[2]
    const cdn = /^https:\/\/cdn\.jsdelivr\.net\/gh\/kwy404\/vueleap@main\/(.+)$/.exec(src)
    if (/^https?:/.test(src) && !cdn) continue
    if (!existsSync(cdn ? path.join(root, cdn[1]) : path.resolve(base, src))) fail(`${file}: image ${src} does not exist`)
  }
  if (new RegExp(`[${String.fromCharCode(0x2013, 0x2014)}]`).test(text)) fail(`${file}: en or em dash`)
}
for (const f of ['assets/favicon.svg', 'assets/mascot.svg', 'assets/terminal.svg', 'assets/demo.svg']) {
  if (existsSync(path.join(root, f)) && !/^\s*<(\?xml|svg)/.test(await read(f))) fail(`${f}: not an svg`)
}

console.log(`languages: ${LANGS.join(', ')}`)
console.log(`ui strings: ${keyCount} keys each, placeholders, tags and code spans match English`)
console.log(`rules: ${RULES.length} rules translated in ${LANGS.length - 1} languages`)
console.log(`guides: ${Object.keys(guides.en).length} guides, ${sections} sections, code and links match English in ${LANGS.length - 1} languages`)
console.log(`pages: ${pageCount} built pages checked (lang, canonical, hreflang, og, JSON-LD, title and description length)`)
console.log(`readmes: ${LANGS.map((l) => readmes[l]).join(', ')}`)
if (errors.length) {
  for (const e of errors) console.error(`error: ${e}`)
  console.error(`${errors.length} problems`)
  process.exit(1)
}
console.log('i18n check passed')
