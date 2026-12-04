// Writes the two share cards (scripts/cards/og.html at 1200x630 and
// scripts/cards/social-preview.html at 1280x640) from the same hopscotch art as
// the site. Render them to PNG with scripts/render-png.sh.
//
//   node scripts/cards.mjs
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const { sprite, courtScene, brandMark } = await import(pathToFileURL(path.join(root, 'site/art.mjs')).href)

function card(width, height, scale) {
  return `<!doctype html>
<html lang="en" data-theme="light" style="color-scheme: only light"><head><meta charset="utf-8"><title>vueleap card</title>
<link rel="stylesheet" href="../../docs/fonts/fonts.css">
<link rel="stylesheet" href="../../docs/style.css">
<style>
html, body { box-sizing: border-box; margin: 0; width: ${width}px; height: ${height}px; overflow: hidden; }
body { display: grid; grid-template-columns: minmax(0, 1fr) ${Math.round(height * 0.8)}px; align-items: center; gap: ${Math.round(24 * scale)}px; padding: 0 ${Math.round(56 * scale)}px; background: var(--c-pave); }
.card-copy { min-width: 0; }
.card-brand { display: flex; align-items: center; gap: 14px; font: 400 ${Math.round(36 * scale)}px var(--font-display); }
.card-brand b { color: var(--c-pink); font-weight: 400; }
.card-h1 { margin: ${Math.round(26 * scale)}px 0 0; font: 400 ${Math.round(92 * scale)}px/1 var(--font-display); letter-spacing: -.015em; color: var(--c-ink); }
.card-h1 span { display: inline-block; margin-top: 8px; padding: 0 .2em .04em; background: var(--c-pink); color: #fff; border: 4px solid var(--c-line); border-radius: .24em; box-shadow: 6px 7px 0 var(--c-line); transform: rotate(-1.6deg); }
.card-sub { margin: ${Math.round(30 * scale)}px 0 0; font: 500 ${Math.round(30 * scale)}px/1.3 var(--font-text); color: var(--c-soft); max-width: 22em; }
.card-cmd { display: inline-block; margin-top: ${Math.round(28 * scale)}px; padding: 10px 22px; border: 3px solid var(--c-line); border-radius: 14px; background: var(--c-raised); font: 600 ${Math.round(28 * scale)}px var(--font-mono); box-shadow: 4px 5px 0 var(--c-line); }
.vl-court { width: 100%; max-width: 100%; height: auto; }
</style></head>
<body>
<div style="position:absolute;width:0;height:0;overflow:hidden">${sprite()}</div>
<div class="card-copy"><div class="card-brand">${brandMark(Math.round(52 * scale))}<span>vue<b>leap</b></span></div>
<h1 class="card-h1">Paste Vue 2. <span>Get Vue 3.</span></h1>
<p class="card-sub">Find what breaks, rewrite what is safe, point at the rest.</p>
<code class="card-cmd">npx vueleap</code></div>
${courtScene({ start: 'START', heaven: 'HEAVEN', alt: 'A hopscotch court drawn in chalk with Hop the frog' })}
</body>
</html>
`
}

await fs.mkdir(path.join(root, 'scripts/cards'), { recursive: true })
await fs.writeFile(path.join(root, 'scripts/cards/og.html'), card(1200, 630, 0.92))
await fs.writeFile(path.join(root, 'scripts/cards/social-preview.html'), card(1280, 640, 0.95))
console.log('wrote scripts/cards/og.html and scripts/cards/social-preview.html')
