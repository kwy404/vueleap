// The art of the hopscotch court: the glyphfox icon sprite, the chalk filter,
// Hop the frog and the scenes (the hero court, the heaven cloud, the 404
// court). Colors come from CSS custom properties (--c-*, --hop-*) in
// docs/style.css, so the same markup follows the light and the dark theme.
// Used by site/build.mjs.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const GLYPHFOX = JSON.parse(readFileSync(require.resolve('glyphfox/icons.json'), 'utf8'))

// Icon names on the page mapped to glyphfox icons.
const ICONS = {
  scan: 'scan',
  understand: 'file-search',
  fix: 'wrench',
  compat: 'plug',
  ship: 'flag',
  plan: 'route',
  checklist: 'list-checks',
  vmodel: 'braces',
  report: 'file-text',
  shield: 'shield-check',
  sparkles: 'sparkles',
  'ui-search': 'search',
  'ui-sun': 'sun',
  'ui-moon': 'moon',
  'ui-system': 'monitor',
  'ui-copy': 'copy',
  'ui-check': 'check',
  'ui-close': 'x',
  'ui-arrow': 'arrow-right',
  'ui-back': 'arrow-left',
  'ui-terminal': 'terminal',
  'ui-lang': 'globe',
  'ui-down': 'chevron-down',
  'ui-menu': 'menu',
  'ui-package': 'package',
  'ui-reset': 'rotate-ccw',
  'ui-alert': 'triangle-alert',
  'ui-circle': 'circle-alert',
  'ui-history': 'history',
  'brand-github': 'brand-github',
  'brand-linkedin': 'brand-linkedin',
}

const f = (n) => Number(n.toFixed(1))

/** Hidden sprite, once per page: icons, Hop, the chalk and grain filters. */
export function sprite() {
  const symbols = Object.entries(ICONS).map(([id, name]) => {
    const data = GLYPHFOX[name]
    if (!data) throw new Error(`glyphfox has no icon "${name}"`)
    return `<symbol id="i-${id}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${data.body}</g></symbol>`
  })
  return `<svg class="vl-sprite" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" width="0" height="0"><defs>
<filter id="vl-chalk" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="3.2" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="9" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.7 1.32" result="m"/><feComposite in="d" in2="m" operator="in"/></filter>
<linearGradient id="vl-hop-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--hop-1)"/><stop offset="1" style="stop-color:var(--hop-2)"/></linearGradient>
<linearGradient id="vl-hop-leg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--hop-2)"/><stop offset="1" style="stop-color:var(--hop-3)"/></linearGradient>
<radialGradient id="vl-glow" cx=".5" cy=".5" r=".5"><stop offset="0" style="stop-color:var(--c-glow);stop-opacity:.55"/><stop offset="1" style="stop-color:var(--c-glow);stop-opacity:0"/></radialGradient>
${symbols.join('\n')}
<symbol id="vl-hop" viewBox="0 0 200 150">${hopBody()}</symbol>
</defs></svg>`
}

/** An icon from the sprite. */
export function icon(name, cls = 'vl-ic') {
  if (!ICONS[name]) throw new Error(`unknown icon ${name}`)
  return `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"></use></svg>`
}

// ------------------------------------------------------------ Hop
// Hop in mid leap, facing right: a green frog in pink sneakers, hind legs
// stretched back, eyes up, a little cheek blush.
function hopBody() {
  return `<ellipse class="hp-shade" cx="104" cy="143" rx="62" ry="5"/>
<path class="hp-leg-far" d="M72 104 38 134" fill="none" stroke="url(#vl-hop-leg)" stroke-width="9" stroke-linecap="round"/>
<path class="hp-shoe" d="M24 130c4-5 12-5 18-1l5 7c1 3-1 5-4 5H22c-5 0-6-6 2-11z"/><path class="hp-sole" d="M20 142h26" stroke-width="3.4" stroke-linecap="round" fill="none"/>
<path class="hp-arm-far" d="M138 100 170 122" fill="none" stroke="url(#vl-hop-leg)" stroke-width="8" stroke-linecap="round"/>
<path class="hp-body" d="M46 84C42 56 74 36 110 40c30 3 52 18 56 42 3 20-12 36-40 40-30 4-76-10-80-38z" fill="url(#vl-hop-body)"/>
<path class="hp-belly" d="M70 108c22 12 58 12 80-4-4 12-24 20-48 18-16-1-28-6-32-14z"/>
<path class="hp-back" d="M64 62c10-12 26-18 44-18" fill="none" stroke-width="3" stroke-linecap="round"/>
<ellipse class="hp-thigh" cx="72" cy="94" rx="27" ry="18" transform="rotate(-24 72 94)" fill="url(#vl-hop-leg)"/>
<path class="hp-leg" d="M60 104 22 128" fill="none" stroke="url(#vl-hop-leg)" stroke-width="11" stroke-linecap="round"/>
<path class="hp-shoe" d="M8 122c5-6 15-6 22-1l6 8c1 3-1 6-5 6H6c-6 0-7-8 2-13z"/><path class="hp-sole" d="M4 135h32" stroke-width="3.6" stroke-linecap="round" fill="none"/><path class="hp-lace" d="M16 121l4 4M21 119l4 4" stroke-width="1.6" stroke-linecap="round"/>
<path class="hp-arm" d="M140 104 180 128" fill="none" stroke="url(#vl-hop-leg)" stroke-width="9" stroke-linecap="round"/>
<circle class="hp-hand" cx="182" cy="130" r="6"/>
<circle class="hp-eyebump" cx="140" cy="42" r="17"/><circle class="hp-eyebump" cx="166" cy="48" r="15"/>
<circle class="hp-eye" cx="141" cy="42" r="12"/><circle class="hp-eye" cx="166" cy="48" r="11"/>
<circle class="hp-pupil" cx="145" cy="43" r="6"/><circle class="hp-pupil" cx="169" cy="49" r="5.4"/>
<circle class="hp-glint" cx="147.5" cy="40.5" r="2.2"/><circle class="hp-glint" cx="171" cy="46.5" r="2"/>
<path class="hp-mouth" d="M150 82c10 8 24 6 34-4" fill="none" stroke-width="3" stroke-linecap="round"/>
<ellipse class="hp-cheek" cx="156" cy="80" rx="7" ry="4.5"/>
<path class="hp-nostril" d="M182 66h2" stroke-width="3" stroke-linecap="round"/>`
}

/** Hop as an inline svg (a use of the symbol). */
export function hop(cls = 'vl-hop-svg', size = [200, 150]) {
  return `<svg class="${cls}" viewBox="0 0 200 150" width="${size[0]}" height="${size[1]}" aria-hidden="true" focusable="false"><use href="#vl-hop"></use></svg>`
}

// ------------------------------------------------------------ the court
// Flat court coordinates (u across, v up, one square is 1 by 1) projected
// with a mild perspective onto the 560 by 520 canvas of the hero scene.
const CX = 280
const Y0 = 468
const W = 118
const H = 74
const proj = (u, v) => [CX + u * W * (1 - 0.068 * v), Y0 - H * (v - 0.036 * v * v)]
const quad = (u0, u1, v0, v1) => [proj(u0, v0), proj(u1, v0), proj(u1, v1), proj(u0, v1)]
const pathOf = (pts) => `M${pts.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`
const center = (u0, u1, v0, v1) => proj((u0 + u1) / 2, (v0 + v1) / 2)

/** The five squares of the journey: [number, u0, u1, v0, v1]. */
export const COURT = [
  [1, -0.5, 0.5, 0, 1],
  [2, -0.5, 0.5, 1, 2],
  [3, -1, 0, 2, 3],
  [4, 0, 1, 2, 3],
  [5, -0.5, 0.5, 3, 4],
]

/**
 * The hero scene: a hopscotch court with Hop on it. `labels` holds the
 * translated words (start, heaven, alt), `season` slots stay in the page.
 */
export function courtScene(labels) {
  const squares = COURT.map(([n, u0, u1, v0, v1]) => {
    const [cx, cy] = center(u0, u1, v0, v1)
    return `<g class="vl-sq" data-sq="${n}" data-x="${f(cx)}" data-y="${f(cy + 8)}" tabindex="-1">
<path class="vl-sq-fill" d="${pathOf(quad(u0, u1, v0, v1))}"/>
<path class="vl-chalkline" d="${pathOf(quad(u0, u1, v0, v1))}" filter="url(#vl-chalk)"/>
<text class="vl-sqnum" x="${f(cx)}" y="${f(cy - 4)}" text-anchor="middle" filter="url(#vl-chalk)">${n}</text>
</g>`
  }).join('\n')
  // Heaven: a half round cap on the last square.
  const [hl, hr] = [proj(-0.5, 4), proj(0.5, 4)]
  const top = proj(0, 5.5)
  const rx = (hr[0] - hl[0]) / 2
  const heaven = `<g class="vl-sq vl-heaven" data-sq="6" data-x="${f(CX)}" data-y="${f(proj(0, 4.55)[1] + 6)}" tabindex="-1">
<path class="vl-sq-fill" d="M${f(hl[0])} ${f(hl[1])}A${f(rx)} ${f(hl[1] - top[1])} 0 0 1 ${f(hr[0])} ${f(hr[1])}Z"/>
<path class="vl-chalkline" d="M${f(hl[0])} ${f(hl[1])}A${f(rx)} ${f(hl[1] - top[1])} 0 0 1 ${f(hr[0])} ${f(hr[1])}Z" filter="url(#vl-chalk)"/>
<text class="vl-heaven-word" x="${CX}" y="${f(proj(0, 4.62)[1])}" text-anchor="middle" filter="url(#vl-chalk)">${labels.heaven}</text>
<path class="vl-sun" d="M${CX - 40} ${f(proj(0, 4.95)[1] + 4)}a40 40 0 0 1 80 0" fill="none" filter="url(#vl-chalk)"/>
</g>`
  const startLine = proj(-1.6, -0.18)
  const startEnd = proj(1.6, -0.18)
  const [sx, sy] = proj(0, -0.62)
  const rope = `<path class="vl-rope" d="M452 392c34-34 70-6 62 38-6 30-48 40-84 18" fill="none" filter="url(#vl-chalk)"/><path class="vl-rope-handle" d="M446 392l-8 12M437 386l-8 12" />`
  const cracks = `<path class="vl-crack" d="M30 470c40-8 72 6 110-4M470 200c-24 22-14 56-44 78M60 120c26 16 18 44 52 54" fill="none"/>`
  const stubs = `<g class="vl-stubs"><rect class="vl-stub s1" x="58" y="428" width="48" height="13" rx="4" transform="rotate(-14 58 428)"/><rect class="vl-stub s2" x="82" y="446" width="44" height="12" rx="4" transform="rotate(8 82 446)"/><rect class="vl-stub s3" x="40" y="454" width="38" height="11" rx="4" transform="rotate(-4 40 454)"/></g>`
  const marbles = `<g class="vl-marbles"><circle class="m1" cx="496" cy="478" r="9"/><circle class="m2" cx="518" cy="492" r="7"/><circle class="m3" cx="478" cy="498" r="6"/></g>`
  const pebbleAt = center(-0.5, 0.5, 1, 2)
  return `<svg class="vl-court" viewBox="0 0 560 520" role="img" aria-label="${labels.alt}" data-court>
<defs><clipPath id="vl-court-clip"><rect width="560" height="520" rx="26"/></clipPath></defs>
<g clip-path="url(#vl-court-clip)">
<rect class="vl-court-bg" width="560" height="520"/>
<circle class="vl-court-glow" cx="400" cy="30" r="260" fill="url(#vl-glow)"/>
${cracks}
<path class="vl-joint" d="M0 330h560M0 120h560M120 0v520M440 0v520" />
<g class="vl-court-art">
${squares}
${heaven}
<path class="vl-chalkline vl-startline" d="M${f(startLine[0])} ${f(startLine[1])}L${f(startEnd[0])} ${f(startEnd[1])}" filter="url(#vl-chalk)"/>
<text class="vl-start" x="${f(sx)}" y="${f(sy + 6)}" text-anchor="middle" filter="url(#vl-chalk)">${labels.start}</text>
</g>
${rope}${stubs}${marbles}
<circle class="vl-pebble" cx="${f(pebbleAt[0] + 34)}" cy="${f(pebbleAt[1] + 10)}" r="7"/>
<g class="vl-hopper" data-hopper transform="translate(${f(sx)} ${f(sy)})"><g class="vl-hopper-in"><svg x="-46" y="-92" width="104" height="78" viewBox="0 0 200 150" aria-hidden="true"><use href="#vl-hop"></use></svg></g></g>
</g>
<rect class="vl-court-edge" width="560" height="520" rx="26" fill="none"/>
</svg>`
}

/** Hop riding a small cloud in the heaven square, for the finished checklist. */
export function heavenCloud() {
  return `<svg class="vl-cloud" viewBox="0 0 220 150" width="160" height="109" aria-hidden="true" focusable="false"><path class="vl-cloud-body" d="M40 118c-22 0-30-26-10-34 0-22 30-30 44-14 8-18 40-16 46 4 22-6 38 16 24 30 8 12-4 18-14 14z"/><use href="#vl-hop" x="58" y="10" width="110" height="82"></use></svg>`
}

/** The 404 scene: a court with no squares left and Hop looking for one. */
export function lostScene(alt) {
  return `<svg class="vl-lost-art" viewBox="0 0 420 240" role="img" aria-label="${alt}"><rect class="vl-court-bg" width="420" height="240" rx="22"/><circle class="vl-court-glow" cx="320" cy="20" r="200" fill="url(#vl-glow)"/><path class="vl-crack" d="M20 200c40-10 70 6 110-6M300 150c-20 20-10 44-40 62" fill="none"/><g filter="url(#vl-chalk)"><path class="vl-chalkline" d="M70 170h110v-70H70z" stroke-dasharray="7 9"/><text class="vl-sqnum" x="125" y="150" text-anchor="middle">?</text><path class="vl-chalkline" d="M200 170h110v-70H200z" stroke-dasharray="7 9"/><text class="vl-sqnum" x="255" y="150" text-anchor="middle">4</text><text class="vl-sqnum" x="255" y="60" text-anchor="middle" style="font-size:44px">0</text></g><svg x="108" y="72" width="130" height="97" viewBox="0 0 200 150" aria-hidden="true"><use href="#vl-hop"></use></svg><circle class="vl-pebble" cx="330" cy="196" r="8"/></svg>`
}

/** A chalk tally mark for a severity: a cross, a triangle or a circle. */
export function tally(sev) {
  const marks = {
    error: '<path d="M4 4l10 10M14 4L4 14"/>',
    warning: '<path d="M9 3l7 12H2z"/>',
    info: '<circle cx="9" cy="9" r="6"/>',
  }
  return `<svg class="vl-tally is-${sev}" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${marks[sev]}</svg>`
}

/** The brand mark: Hop's face on a chalk square. */
export function brandMark(size = 36) {
  return `<svg class="vl-mark" viewBox="0 0 48 48" width="${size}" height="${size}" aria-hidden="true" focusable="false"><rect class="vl-mark-sq" x="3" y="3" width="42" height="42" rx="11"/><ellipse class="hp-bodyflat" cx="24" cy="29" rx="16" ry="11"/><circle class="hp-eyebump" cx="15" cy="17" r="8"/><circle class="hp-eyebump" cx="33" cy="17" r="8"/><circle class="hp-eye" cx="15" cy="17" r="5.4"/><circle class="hp-eye" cx="33" cy="17" r="5.4"/><circle class="hp-pupil" cx="16.4" cy="17.4" r="2.6"/><circle class="hp-pupil" cx="34.4" cy="17.4" r="2.6"/><path class="hp-mouth" d="M14 31c6 6 14 6 20 0" fill="none" stroke-width="2.4" stroke-linecap="round"/></svg>`
}

/** A pavement crack with a weed, drawn between sections. */
export function crack() {
  return `<svg class="vl-crackline" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="vl-crack" d="M0 22c80-10 120 8 190-2s90 10 170 0 110-8 190 2 110 6 190-4 130 8 210-2 160 6 250-2" fill="none"/><g class="vl-weed"><path d="M742 21c-4-10-2-16 2-20M742 21c6-8 12-10 16-10M742 21c-8-4-14-4-18-1"/></g></svg>`
}
