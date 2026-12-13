import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

type Weather = 'sunny' | 'cloudy' | 'rainy'

// Thresholds on the context window's fill, in percent.
const CLOUDY_AT = 60
const RAINY_ABOVE = 90

function weatherFor(percent: number): Weather {
  if (percent > RAINY_ABOVE) return 'rainy'
  if (percent >= CLOUDY_AT) return 'cloudy'
  return 'sunny'
}

// ---------- colors ----------

const sunny = makeColors({
  label: 'Sunny',
  roles: { accent: '#d9822b', danger: '#c2412d', success: '#4f8a2e', warning: '#c98a12', pro: '#8a5cb8' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#fbefcf',
        'surface-1': '#fdf4dc',
        'surface-2': '#fffaea',
        'text-primary': '#2e2413',
        'text-secondary': '#594a2e',
        'text-muted': '#6e5e40',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1f1a10',
        'surface-1': '#282113',
        'surface-2': '#302818',
        'surface-3': '#372e1c',
        'text-primary': '#f8ecd2',
        'text-secondary': '#d9c9a6',
        'text-muted': '#b5a47f',
      },
    },
  },
})

const cloudy = makeColors({
  label: 'Cloudy',
  roles: { accent: '#5b7390', danger: '#b4473d', success: '#4d7d5a', warning: '#a87a26', pro: '#76649a' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e3e7ec',
        'surface-1': '#ebeef2',
        'surface-2': '#f3f5f8',
        'text-primary': '#1f252d',
        'text-secondary': '#434c58',
        'text-muted': '#56606d',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#191c21',
        'surface-1': '#20242a',
        'surface-2': '#272b32',
        'surface-3': '#2d3239',
        'text-primary': '#e9edf2',
        'text-secondary': '#c3cad3',
        'text-muted': '#9ea7b2',
      },
    },
  },
})

const rainy = makeColors({
  label: 'Rainy',
  roles: { accent: '#3f7fb3', danger: '#c0463e', success: '#3f8a6e', warning: '#b58124', pro: '#6a66b8' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#d6dee6',
        'surface-1': '#dfe6ed',
        'surface-2': '#e9eef3',
        'text-primary': '#16202b',
        'text-secondary': '#36475a',
        'text-muted': '#485a6d',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#11161d',
        'surface-1': '#171e26',
        'surface-2': '#1d252f',
        'surface-3': '#222b36',
        'text-primary': '#e3ebf3',
        'text-secondary': '#b9c6d4',
        'text-muted': '#93a3b4',
      },
    },
  },
})

// ---------- scenes (pure vector, slow CSS motion) ----------
// The root has no viewBox so each layer can pin itself: the sun to the top-right
// corner, clouds to the top band, rain over everything, on any window shape.

const ROOT = '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">'

// Rain: one path per layer, two stacked 800-unit tiles so the fall loops seamlessly.
function rainPath(cls: string, seed: number, count: number, len: number): string {
  let d = ''
  for (let i = 0; i < count; i++) {
    const x = ((i * 137 + seed * 71) % 1100) - 100
    const y = (i * 89 + seed * 41) % 800
    d += `M${x} ${y}l-${len >> 2} ${len}M${x} ${y - 800}l-${len >> 2} ${len}`
  }
  return `<path class="${cls}" d="${d}"/>`
}

function cloud(cls: string, x: number, y: number, s: number): string {
  // A puffy cloud built from overlapping circles on a flat base.
  const c = (cx: number, cy: number, r: number) => `<circle cx="${x + cx * s}" cy="${y + cy * s}" r="${r * s}"/>`
  return `<g class="${cls}">${c(0, 0, 60)}${c(70, -30, 80)}${c(150, -5, 65)}${c(210, 15, 45)}${c(-55, 20, 40)}<rect x="${x - 95 * s}" y="${y + 15 * s}" width="${350 * s}" height="${45 * s}" rx="${22 * s}"/></g>`
}

const SUN = `<svg width="100%" height="100%" viewBox="0 0 600 420" preserveAspectRatio="xMaxYMin meet">
<g class="sunwrap">
<circle class="glow" cx="470" cy="130" r="120"/>
<g class="rays">${Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6
  const r1 = 95, r2 = 135
  return `<line x1="${(470 + r1 * Math.cos(a)).toFixed(1)}" y1="${(130 + r1 * Math.sin(a)).toFixed(1)}" x2="${(470 + r2 * Math.cos(a)).toFixed(1)}" y2="${(130 + r2 * Math.sin(a)).toFixed(1)}"/>`
}).join('')}</g>
<circle class="sun" cx="470" cy="130" r="72"/>
</g></svg>`

const SUNNY_SVG = `${ROOT}
<style>
.sky{fill:url(#sky)}
.s0{stop-color:#5fb6f2}.s1{stop-color:#bfe3fb}.s2{stop-color:#fff1cf}
.glow{fill:#ffe17a;opacity:.55;transform-origin:470px 130px;animation:pulse 7s ease-in-out infinite}
.rays{stroke:#ffb020;stroke-width:10;stroke-linecap:round;transform-origin:470px 130px;animation:spin 90s linear infinite}
.sun{fill:#ffc531}
.puff{fill:#ffffff;opacity:.92}
.p1{animation:drift 110s linear infinite;animation-delay:-20s}
.p2{animation:drift 150s linear infinite;animation-delay:-95s}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
@keyframes drift{from{transform:translateX(-500px)}to{transform:translateX(2100px)}}
@media (prefers-color-scheme: dark){
.s0{stop-color:#1c2a4a}.s1{stop-color:#4a3550}.s2{stop-color:#8a4f2c}
.glow{fill:#ff9d3c;opacity:.4}.rays{stroke:#f08a24}.sun{fill:#ffb347}.puff{fill:#e9c9b0;opacity:.35}}
</style>
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s0"/><stop offset=".6" class="s1"/><stop offset="1" class="s2"/></linearGradient></defs>
<rect class="sky" width="100%" height="100%"/>
${SUN}
<svg width="100%" height="100%" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMin meet">
${cloud('puff p1', 0, 170, 0.7)}${cloud('puff p2', 0, 330, 0.5)}
</svg>
</svg>`

const CLOUDY_SVG = `${ROOT}
<style>
.sky{fill:url(#sky)}
.s0{stop-color:#97a6b6}.s1{stop-color:#c9d1da}.s2{stop-color:#e6e9ed}
.glow{fill:#fff3c4;opacity:.35}
.rays{display:none}
.sun{fill:#f6e3a1;opacity:.8}
.cA{fill:#f4f6f8}.cB{fill:#d5dbe2}.cC{fill:#b5bfca}
.k1{animation:drift 120s linear infinite;animation-delay:-10s}
.k2{animation:drift 90s linear infinite;animation-delay:-60s}
.k3{animation:drift 160s linear infinite;animation-delay:-100s}
.k4{animation:drift 105s linear infinite;animation-delay:-35s}
.k5{animation:drift 140s linear infinite;animation-delay:-130s}
.k6{animation:drift 95s linear infinite;animation-delay:-80s}
@keyframes drift{from{transform:translateX(-900px)}to{transform:translateX(1900px)}}
@media (prefers-color-scheme: dark){
.s0{stop-color:#1b2028}.s1{stop-color:#272e38}.s2{stop-color:#333b46}
.glow{fill:#6d6440;opacity:.3}.sun{fill:#8f8458;opacity:.6}
.cA{fill:#4b5563}.cB{fill:#3d4553}.cC{fill:#313844}}
</style>
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s0"/><stop offset=".6" class="s1"/><stop offset="1" class="s2"/></linearGradient></defs>
<rect class="sky" width="100%" height="100%"/>
${SUN}
<svg width="100%" height="100%" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMin meet">
${cloud('cC k3', 100, 120, 2.0)}${cloud('cB k2', 300, 260, 1.7)}${cloud('cA k1', 0, 170, 1.5)}${cloud('cB k4', -200, 400, 1.3)}${cloud('cC k5', 200, 330, 1.6)}${cloud('cA k6', -100, 70, 1.2)}
</svg>
</svg>`

const RAINY_SVG = `${ROOT}
<style>
.sky{fill:url(#sky)}
.s0{stop-color:#4d5d70}.s1{stop-color:#7d8fa3}.s2{stop-color:#a9b6c4}
.r1,.r2,.r3{fill:none;stroke-linecap:round}
.r1{stroke:#eef5fb;stroke-width:2.5;opacity:.75;animation:fall 1.1s linear infinite}
.r2{stroke:#dbe6f0;stroke-width:1.8;opacity:.55;animation:fall 1.6s linear infinite}
.r3{stroke:#c7d5e2;stroke-width:1.2;opacity:.4;animation:fall 2.3s linear infinite}
.cD{fill:#3c4857}.cE{fill:#56647a}
.k1{animation:sway 40s ease-in-out infinite}
.k2{animation:sway 55s ease-in-out infinite;animation-delay:-20s}
@keyframes fall{from{transform:translate(0,0)}to{transform:translate(-200px,800px)}}
@keyframes sway{0%,100%{transform:translateX(-40px)}50%{transform:translateX(40px)}}
@media (prefers-color-scheme: dark){
.s0{stop-color:#080c12}.s1{stop-color:#121a25}.s2{stop-color:#1c2633}
.r1{stroke:#9cc0e0}.r2{stroke:#7fa4c6}.r3{stroke:#64869f}
.cD{fill:#1f2833}.cE{fill:#2b3644}}
</style>
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="s0"/><stop offset=".55" class="s1"/><stop offset="1" class="s2"/></linearGradient></defs>
<rect class="sky" width="100%" height="100%"/>
<svg width="100%" height="100%" viewBox="0 0 800 800" preserveAspectRatio="xMidYMid slice">
${rainPath('r3', 3, 70, 24)}${rainPath('r2', 2, 55, 34)}${rainPath('r1', 1, 40, 46)}
</svg>
<svg width="100%" height="100%" viewBox="0 0 1600 700" preserveAspectRatio="xMidYMin meet">
${cloud('cE k2', -80, 90, 2.0)}${cloud('cE k1', 560, 100, 2.1)}${cloud('cE k2', 1180, 95, 1.9)}${cloud('cD k1', 180, 20, 2.0)}${cloud('cD k2', 860, 10, 2.2)}${cloud('cD k1', 1450, 30, 1.6)}
</svg>
</svg>`

const SCENES: Record<Weather, string> = { sunny: SUNNY_SVG, cloudy: CLOUDY_SVG, rainy: RAINY_SVG }
const ALT: Record<Weather, string> = {
  sunny: 'A bright sun over soft hills',
  cloudy: 'Grey clouds drifting across a dim sun',
  rainy: 'Steady rain falling from dark clouds',
}
const LABEL: Record<Weather, string> = { sunny: '☀️ Sunny', cloudy: '☁️ Cloudy', rainy: '🌧️ Rainy' }

// ---------- looks ----------

const LOOKS: Record<Weather, ThemeSetArgs> = {
  sunny: {
    colors: sunny.theme,
    backdrop: { scene: 'sunny', glass: { blur: 8, opacity: 0.45 } },
    sound: {
      cues: { done: { layers: [{ wave: 'bell', notes: ['C6', 'E6', 'G6'], step: 0.09, gain: 0.25 }] } },
    },
  },
  cloudy: {
    colors: cloudy.theme,
    backdrop: { scene: 'cloudy', glass: { blur: 8, opacity: 0.45 } },
    sound: { ambience: { layers: [{ wave: 'brown', drone: true, gain: 0.12 }] } },
  },
  rainy: {
    colors: rainy.theme,
    backdrop: { scene: 'rainy', glass: { blur: 10, opacity: 0.5 } },
    sound: { ambience: { layers: [{ wave: 'pink', drone: true, gain: 0.25 }] } },
  },
}

const PROBLEMS = [...sunny.problems, ...cloudy.problems, ...rainy.problems]

let current: Weather | undefined
// Set to a weather to preview it; undefined follows context usage.
let forced: Weather | undefined

async function refresh($: EngineInterface): Promise<void> {
  const { context } = await $.session.usage()
  const percent = context.percent ?? 0
  const weather = forced ?? weatherFor(percent)
  $.ui.status(`${LABEL[weather]} · ${percent}% context${forced ? ' (preview)' : ''}`)
  if (weather === current) return
  current = weather
  try {
    const set = await $.theme.set(LOOKS[weather])
    if (!set.isDrawn) $.ui.log(`weather-context: ${set.reason}`)
  } catch (error) {
    // An older build may refuse `sound`; set the look again without it.
    $.ui.log(String(error))
    const { sound: _sound, ...silent } = LOOKS[weather]
    await $.theme.set(silent)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = PROBLEMS.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) $.ui.toast(unpainted)
    current = undefined
    await $.command.register({
      name: 'weather',
      description: 'Preview a weather look (sunny, cloudy, rainy) or go back to following context usage (auto)',
    })
    const result = await next(e)
    await refresh($).catch(error => $.ui.log(String(error)))
    return result
  })

  on('turn.complete', async ($, e, next) => {
    const result = await next(e)
    await refresh($).catch(error => $.ui.log(String(error)))
    return result
  })

  on('tool.call', async ($, e, next) => {
    const result = await next(e)
    await refresh($).catch(error => $.ui.log(String(error)))
    return result
  })

  on('session.compact', async ($, e, next) => {
    const result = await next(e)
    await refresh($).catch(error => $.ui.log(String(error)))
    return result
  })

  on('command.run', { command: 'weather' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    if (arg === 'sunny' || arg === 'cloudy' || arg === 'rainy') forced = arg
    else if (arg === '' || arg === 'auto') forced = undefined
    else return { text: 'Usage: /weather sunny | cloudy | rainy | auto' }
    await refresh($).catch(error => $.ui.log(String(error)))
    return { text: forced ? `Previewing ${LABEL[forced]}. Run /weather auto to follow context usage again.` : 'Following context usage again.' }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') return next(e)
    const scene = e.props.scene as Weather
    const source = SCENES[scene]
    if (source === undefined) return next(e)
    const { Svg } = $.ui.resolve(e)
    return <Svg source={source} alt={ALT[scene]} isInteractive />
  })
}
