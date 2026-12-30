/**
 * DeepGame combat effects: original procedural Canvas 2D, independent of the
 * Pixi stage/actor and of Sprite Forge's frame images. No clocks or DOM state.
 */
export const VFX_DURATION_MS = Object.freeze({
  charge: 850, dash: 260, slash: 350, heavy: 545, ultimate: 1250,
  impact: 320, backstep: 290, hurt: 260, recovery: 350,
})
export type VfxKind = keyof typeof VFX_DURATION_MS
export type VfxCue = Readonly<{
  kind: VfxKind
  progress: number
  x: number
  y: number
  facing?: 1 | -1
  scale?: number
  seed?: number
  variant?: number
}>
export type VfxOptions = Readonly<{ quality?: 'high' | 'low'; reducedMotion?: boolean }>
type Ctx = CanvasRenderingContext2D

const TAU = Math.PI * 2
const BLUE = '#2682ff'
const LILAC = '#889eff'
const CYAN = '#76e3ff'
const WHITE = '#edfaff'
const INK = '#111a46'
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const mix = (a: number, b: number, u: number) => a + (b - a) * u
const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 3
const smooth = (t: number) => { const u = clamp(t); return u * u * (3 - 2 * u) }
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
const fade = (t: number, a: number, b: number) => 1 - smooth(span(t, a, b))
const pick = (seed: number, i: number) => {
  let h = Math.imul((seed | 0) + 1103515245, 1664525) ^ Math.imul(i + 177, 0x9e3779b1)
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b)
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b)
  return ((h ^ (h >>> 16)) >>> 0) / 0x100000000
}
type Fx = { c: Ctx; u: number; seed: number; low: boolean; reduced: boolean; alpha: number; variant: number }

function opacity(f: Fx, a: number) { f.c.globalAlpha = clamp(a * f.alpha) }
function stroke(f: Fx, color: string, w: number, a: number) {
  const c = f.c
  opacity(f, a); c.strokeStyle = color; c.lineWidth = w; c.stroke()
}
function fill(f: Fx, color: string, a: number) {
  opacity(f, a); f.c.fillStyle = color; f.c.fill()
}
function glow(f: Fx, x: number, y: number, r: number, a: number, color = '72,146,255') {
  if (a <= 0 || r <= 0) return
  const c = f.c
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, `rgba(${color},.72)`)
  g.addColorStop(.32, `rgba(${color},.26)`)
  g.addColorStop(1, `rgba(${color},0)`)
  opacity(f, a); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2)
}
function line(c: Ctx, x: number, y: number, xx: number, yy: number) {
  c.beginPath(); c.moveTo(x, y); c.lineTo(xx, yy)
}
function diamond(c: Ctx, x: number, y: number, r: number, w = 1) {
  c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * w, y); c.lineTo(x, y + r)
  c.lineTo(x - r * w, y); c.closePath()
}
function ellipse(c: Ctx, x: number, y: number, rx: number, ry: number, a = 0, b = TAU, tilt = 0) {
  c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), tilt, a, b)
}

/** Multi-stroke caustic edge, not per-particle shadow blur. */
function luminousEdge(f: Fx, power: number, width: number) {
  if (!f.low) stroke(f, BLUE, width + 9, power * .16)
  stroke(f, BLUE, width + 4, power * .30)
  stroke(f, CYAN, width + 1, power * .72)
  stroke(f, WHITE, Math.max(.72, width - .25), power)
}

/** Deterministic branched lightning; smooth interpolation between jitter keys. */
function bolt(f: Fx, ax: number, ay: number, bx: number, by: number, n: number, jitter: number,
  a: number, width = 1.05, salt = 0, fork = true) {
  if (a < .015 || n < 2) return
  const c = f.c, dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1
  const ns = f.low ? Math.min(6, n) : n
  const phase = f.reduced ? 0 : f.u * 7.7, key = Math.floor(phase), morph = smooth(phase - key)
  const random = (i: number) => {
    const p = salt + i * 5
    return mix(pick(f.seed, p + key * 151), pick(f.seed, p + (key + 1) * 151), morph)
  }
  let fx = ax, fy = ay
  c.beginPath(); c.moveTo(ax, ay)
  for (let i = 1; i < ns; i++) {
    const t = i / ns
    const j = (random(i) - .5) * jitter * Math.sin(t * Math.PI)
    const r = (random(i + 21) - .5) * Math.min(l * .075, jitter * .17)
    const x = ax + (dx / l) * r + dx * t - (dy / l) * j
    const y = ay + (dy / l) * r + dy * t + (dx / l) * j
    c.lineTo(x, y)
    if (i === Math.floor(ns * .52)) { fx = x; fy = y }
  }
  c.lineTo(bx, by)
  luminousEdge(f, a, width)
  if (fork && !f.low) {
    const s = (random(56) > .5 ? 1 : -1)
    c.beginPath(); c.moveTo(fx, fy)
    c.lineTo(fx + dx * .09 - dy / l * jitter * .34 * s, fy + dy * .09 + dx / l * jitter * .34 * s)
    c.lineTo(fx + dx * .2 - dy / l * jitter * .25 * s, fy + dy * .2 + dx / l * jitter * .25 * s)
    stroke(f, CYAN, .97, a * .50)
  }
}

/** Compact trails instead of a screen-wide flash. */
function sparks(f: Fx, x: number, y: number, n: number, radius: number, a: number,
  bias = 0, spread = Math.PI * .68, gravity = 0, salt = 0) {
  if (a < .013) return
  const { c, u, seed, low, reduced } = f
  const k = low ? Math.ceil(n * .52) : n
  const time = easeOut(u)
  for (let i = 0; i < k; i++) {
    const s = salt + i * 9
    const theta = bias + (pick(seed, s) - .5) * spread
    const d = radius * (.22 + pick(seed, s + 1) * .78) * time
    const px = x + Math.cos(theta) * d, py = y + Math.sin(theta) * d + gravity * u * u
    const vel = .25 + .75 * pick(seed, s + 2)
    const life = fade(u, .36 + .26 * vel, .83 + .17 * vel)
    const tail = (3 + 14 * vel) * life * (reduced ? .6 : 1)
    line(c, px - Math.cos(theta) * tail, py - Math.sin(theta) * tail, px, py)
    stroke(f, i % 4 === 0 ? LILAC : CYAN, i % 5 === 0 ? 2.0 : 1.1, a * life)
    if (!low && i % 4 === 0) {
      diamond(c, px, py, 2.1 * life, .62)
      fill(f, WHITE, a * life)
    }
  }
}

function charge(f: Fx) {
  const { c, u, low, seed } = f
  const power = (.24 + .76 * smooth(u * 1.23)) * fade(u, .88, 1)
  const x = 58, y = -16
  const radius = 58 + 7 * (1 - u)
  glow(f, x, y, 76, .42 * power, '37,102,255')
  for (let j = 0; j < 3; j++) {
    const a = .46 + u * (.32 + j * .22) + j * 2.1
    const rx = radius + j * 8, ry = 16 + j * 7
    ellipse(c, x, y + j * 7, rx, ry, a, a + 1.21 + j * .33, -.36 + j * .24)
    stroke(f, BLUE, 5 - j, power * .19)
    stroke(f, j === 0 ? WHITE : CYAN, j === 0 ? 1.6 : 1, power * (.64 - .08 * j))
  }
  for (let j = 0; j < (low ? 8 : 17); j++) {
    const t = (u * (.42 + pick(seed, j * 11) * .56) + pick(seed, j * 11 + 1)) % 1
    const angle = pick(seed, j * 11 + 2) * TAU + .68 * u
    const d = 5 + (1 - t) ** 1.5 * (54 + pick(seed, j * 11 + 3) * 47)
    const a = Math.sin(t * Math.PI) * power
    const px = x + Math.cos(angle) * d, py = y + Math.sin(angle) * d * .79
    line(c, px, py, px + Math.cos(angle) * (3 + t * 7), py + Math.sin(angle) * (3 + t * 6))
    stroke(f, j % 3 === 0 ? WHITE : CYAN, 1, a * .78)
  }
  bolt(f, x - 42, y + 14, x + 40, y - 23, 8, 31, power * .81, 1.12, 11)
  bolt(f, x + 28, y + 19, x + 62, y + 3, 6, 19, power * .56, .7, 115, false)
  diamond(c, x + 1, y - 4, 7 + u * 3, .42); fill(f, WHITE, power * .9)
}

function sweep(f: Fx, backward: boolean) {
  const { c, u, seed, low } = f
  const sign = backward ? -1 : 1
  const a = fade(u, .12, 1), p = easeOut(u)
  c.save(); c.scale(sign, 1)
  glow(f, -52 + 70 * p, 2, 79, .31 * a)
  for (let i = 0, n = low ? 7 : 15; i < n; i++) {
    const j = i * 7
    const yy = (pick(seed, j) - .5) * 122 + 30, dx = pick(seed, j + 1)
    const x = -177 + 172 * p * (.64 + dx * .36) + dx * 69
    const len = (29 + 160 * pick(seed, j + 2)) * (.65 + a * .35) * (backward ? .65 : 1)
    c.beginPath(); c.moveTo(x - len, yy + 12)
    c.quadraticCurveTo(x - len * .30, yy - 4, x + 18, yy - (i % 3) * 1.8)
    stroke(f, i % 4 === 0 ? LILAC : BLUE, i % 4 === 0 ? 4 : 2.1, a * .36)
    stroke(f, i % 3 === 0 ? WHITE : CYAN, i % 3 === 0 ? 1.65 : .8, a * (.34 + dx * .48))
  }
  bolt(f, -205 + 74 * p, 64, 16 + 24 * p, 37, 9, 23, a * .77, .9, 94)
  sparks(f, -30, 35, 12, 122, a * .74, Math.PI, Math.PI * .64, 24, 84)
  c.restore()
}

/** Tapered edge with a gradient inside the hand-shaped sweeping silhouette. */
function crescent(f: Fx, x: number, y: number, rx: number, ry: number, angle: number,
  power: number, thin = false, reverse = false) {
  if (power < .012) return
  const c = f.c
  c.save(); c.translate(x, y); c.rotate(angle)
  if (reverse) c.scale(1, -1)
  const bx = rx * .83, by = ry * .69
  const g = c.createLinearGradient(-rx * .82, ry * .58, rx * 1.10, -ry * .61)
  g.addColorStop(0, 'rgba(32,68,176,0)')
  g.addColorStop(.26, 'rgba(29,104,249,.53)')
  g.addColorStop(.62, 'rgba(86,200,255,.77)')
  g.addColorStop(.86, 'rgba(195,245,255,.94)')
  g.addColorStop(1, 'rgba(241,254,255,.82)')
  c.beginPath(); c.moveTo(-rx * .96, by)
  c.bezierCurveTo(-rx * .33, -ry * .47, rx * .63, -ry * 1.23, rx * 1.13, -ry * .48)
  c.bezierCurveTo(rx * .99, ry * .44, rx * .27, ry * .93, -rx * .96, by)
  c.bezierCurveTo(-rx * .16, ry * .48, rx * .58, ry * .32, bx, -ry * .34)
  c.bezierCurveTo(rx * .42, -ry * .49, -rx * .43, by * .53, -rx * .96, by); c.closePath()
  opacity(f, power * (thin ? .48 : .67)); c.fillStyle = g; c.fill()
  c.beginPath(); c.moveTo(-rx * .94, by)
  c.bezierCurveTo(-rx * .31, -ry * .45, rx * .63, -ry * 1.23, rx * 1.13, -ry * .48)
  luminousEdge(f, power * (thin ? .52 : .93), thin ? 1.4 : 2.5)
  c.beginPath(); c.moveTo(-rx * .52, by * .81)
  c.bezierCurveTo(rx * .18, ry * .79, rx * .87, ry * .03, rx * 1.13, -ry * .48)
  stroke(f, CYAN, thin ? .8 : 1.25, power * .65)
  c.restore()
}

function cut(f: Fx) {
  const { c, u, variant, low } = f
  const p = easeOut(u), a = smooth(u * 21) * fade(u, .26, .98)
  const swing = [ -.36, .34, -.12 ][variant]
  const x = 50 + 85 * p, y = [-12, 3, -19][variant]
  const sx = 88 + p * (variant === 2 ? 82 : 47), sy = 76 + 36 * p
  if (!low) crescent(f, x - 21, y + (variant % 2 ? -16 : 18), sx * 1.04, sy * .93,
    swing + .19 - p * .14, a * .50, true, variant === 1)
  glow(f, x + 53, y - 14, 108, a * .30)
  crescent(f, x, y, sx, sy, swing + (1 - p) * .39, a, false, variant === 1)
  bolt(f, x + 20, y + 14, x + sx * .88, y + (variant === 1 ? 49 : -39), 7, 28, a * .76, .93, 80 + variant * 17)
  sparks(f, x + 32, y - 13, 20, 147, a * .84, variant === 1 ? .19 : -.27, Math.PI * 1.15, 33, 311)
}

function shatter(f: Fx, x: number, y: number, count: number, radius: number, a: number,
  spread = TAU, bias = 0, salt = 0) {
  const { c, u, seed, low, reduced } = f
  const n = low ? Math.ceil(count * .48) : count
  const p = easeOut(u)
  for (let i = 0; i < n; i++) {
    const j = salt + 14 * i, angle = (pick(seed, j) - .5) * spread + bias
    const m = .25 + .75 * pick(seed, j + 1), q = radius * m * p
    const xx = x + Math.cos(angle) * q, yy = y + Math.sin(angle) * q + 40 * u * u
    const k = (5 + 14 * m) * (1 - .35 * u), w = 1.7 + pick(seed, j + 3) * k * .6
    const z = angle + (reduced ? .25 : (pick(seed, j + 4) - .5) * u * 5.1)
    const sn = Math.sin(z), cs = Math.cos(z)
    c.beginPath(); c.moveTo(xx + cs * k, yy + sn * k)
    c.lineTo(xx - cs * k * .51 - sn * w, yy - sn * k * .51 + cs * w)
    c.lineTo(xx - cs * k * .64 + sn * w * .65, yy - sn * k * .64 - cs * w * .65); c.closePath()
    fill(f, i % 4 === 0 ? LILAC : INK, a * .66)
    stroke(f, i % 3 === 0 ? WHITE : CYAN, .55 + m * .62, a * .8)
  }
}

function heavy(f: Fx) {
  const { c, u } = f
  const p = easeOut(u), a = smooth(u * 22) * fade(u, .22, .99)
  glow(f, 111, 64, 132, a * .53, '29,116,255')
  crescent(f, 51 + 57 * p, -24 + 46 * p, 110 + p * 41, 78 + 32 * p,
    1.06 + (1 - p) * .23, a, false)
  const floor = 44, r = 9 + 195 * p
  for (let i = 0; i < (f.low ? 2 : 3); i++) {
    ellipse(c, 129, floor + i * 6, r + i * 15, r * (.135 + i * .017), 0, TAU, -.04)
    const pulse = a * fade(u, .31 + i * .06, .78 + i * .07)
    stroke(f, BLUE, 6.4 - 1.3 * i, pulse * .29)
    stroke(f, i === 0 ? WHITE : CYAN, 2.1 - .42 * i, pulse * .84)
  }
  bolt(f, 51, -70, 132, 55, 11, 37, a * .98, 2, 141)
  bolt(f, 130, 48, 226 + 46 * p, 68, 7, 19, a * .63, 1.15, 221)
  shatter(f, 129, 43, 16, 185, a * .88, Math.PI * .86, -Math.PI / 2, 190)
  sparks(f, 128, 48, 23, 172, a, -Math.PI / 2, Math.PI * 1.1, 57, 320)
}

function impact(f: Fx, hurt: boolean) {
  const { c, u, low } = f, a = fade(u, .11, .99), p = easeOut(u)
  glow(f, 0, 0, (hurt ? 52 : 88) + 13 * p, a * .57, '41,132,255')
  const r = (hurt ? 26 : 43) * (.43 + .57 * p) * (1 - .53 * u)
  c.beginPath()
  for (let i = 0; i < 20; i++) {
    const t = i / 20 * TAU - .66, rr = i % 2 === 0 ? r * (.54 + pick(f.seed, i + 710) * .78) : r * .18
    const x = Math.cos(t) * rr * 1.12, y = Math.sin(t) * rr
    if (i === 0) c.moveTo(x, y); else c.lineTo(x, y)
  }
  c.closePath()
  fill(f, '#4b9dff', a * .66); stroke(f, CYAN, 1.5, a * .74)
  diamond(c, -1, 0, r * .57, .59); fill(f, WHITE, a * .91)
  if (!low) bolt(f, -r, -r * .45, r * 1.44, r * .59, 7, 21, a * .94, 1.0, 52)
  sparks(f, 0, 0, hurt ? 10 : 26, hurt ? 83 : 133, a, 0, TAU, 26, 45)
  if (!hurt) shatter(f, 0, 0, 8, 87, a * .53, TAU, 0, 200)
}

function ultimate(f: Fx) {
  const { c, u, low, seed } = f
  const a = smooth(u * 19) * fade(u, .5, 1), p = easeOut(u)
  const strike = smooth(span(u, .14, .30)) * fade(u, .48, .97)
  const before = fade(u, .16, .30), x = 142, y = -16
  glow(f, x, y, 186 + p * 46, .45 * a, '50,106,255')
  glow(f, x + 92, y - 11, 178, .40 * strike, '54,142,255')
  // Leading ink-like diagonal rip, framed by discrete separated glass plates.
  const cutX = 162 + p * 24
  const h = 129 * smooth(u * 9)
  const sourceX = -84 - p * 56, endX = 404 + p * 37
  if (h > 1 && a > .02) {
    c.beginPath(); c.moveTo(sourceX, h * .84)
    c.lineTo(cutX - 103, h * .27); c.lineTo(cutX - 25, -h * .33)
    c.lineTo(endX, -h * .97); c.lineTo(cutX + 50, -h * .22)
    c.lineTo(cutX + 6, h * .47); c.lineTo(sourceX, h * .84); c.closePath()
    fill(f, '#0b1233', (before * .24 + strike * .7) * a)
    c.beginPath(); c.moveTo(sourceX, h * .84); c.lineTo(cutX - 103, h * .27)
    c.lineTo(cutX - 25, -h * .33); c.lineTo(endX, -h * .97)
    luminousEdge(f, a * (.5 + .45 * strike), 2.1)
    c.beginPath(); c.moveTo(sourceX, h * .84); c.lineTo(cutX + 6, h * .47)
    c.lineTo(cutX + 50, -h * .22); c.lineTo(endX, -h * .97)
    stroke(f, CYAN, 1.1, a * .75 * strike)
  }
  for (let i = 0; i < (low ? 3 : 7); i++) {
    const j = 40 + 9 * i, fromX = 13 + pick(seed, j) * 241, fromY = 64 - (fromX * .42)
    const theta = (pick(seed, j + 3) > .52 ? 1 : -1)
    const destX = fromX + (38 + pick(seed, j + 1) * 124) * (i % 2 ? 1 : -1)
    const destY = fromY + theta * (24 + pick(seed, j + 2) * 119)
    bolt(f, fromX, fromY, mix(fromX, destX, p), mix(fromY, destY, p), 7, 29,
      a * (.29 + strike * .58), i === 0 ? 1.48 : .87, i * 102 + 9, i % 2 === 0)
  }
  if (!low) crescent(f, x + 32, y + 27, 199 + p * 35, 100, -.53, strike * .42, true)
  crescent(f, x + 30, y + 6, 147 + p * 82, 84 + p * 15, -.40, strike * .84)
  const peak = smooth(span(u, .22, .30)) * fade(u, .35, .77)
  const q = { ...f, u: span(u, .22, 1) }
  shatter(q, x + 78, y + 2, 32, 269, strike * .95, Math.PI * 1.65, -.18, 210)
  sparks(q, x + 71, y + 4, 29, 289, peak, -.21, Math.PI * 1.61, 23, 143)
  if (peak > .03) {
    bolt(f, -48, 67, 385, -84, 15, 26, peak * .91, 1.24, 1525)
    glow(f, 220, -15, 89, peak * .55, '127,207,255')
  }
}

function recovery(f: Fx) {
  const a = fade(f.u, .11, 1), c = f.c
  const x = 57 + 15 * f.u, y = -21 + 9 * f.u
  bolt(f, x - 26, y + 9, x + 29, y - 9, 5, 12, a * .51, .72, 71, false)
  sparks(f, x, y, 9, 73, a * .58, .35, Math.PI * 1.41, 30, 48)
  diamond(c, x + 5, y - 2, 4 * a, .55); fill(f, CYAN, a * .65)
}

/** Known actions only. Constant space other than one local path at a time. */
export function drawVfx(ctx: Ctx, cue: VfxCue, options: VfxOptions = {}): void {
  const { kind, progress, x, y } = cue
  if (!Object.prototype.hasOwnProperty.call(VFX_DURATION_MS, kind) ||
      !Number.isFinite(progress) || progress < 0 || progress >= 1 ||
      !Number.isFinite(x) || !Number.isFinite(y)) return
  const scale = cue.scale ?? 1
  if (!Number.isFinite(scale) || scale <= 0 || scale > 16) return
  const variant = Number.isFinite(cue.variant) ? Math.abs(Math.trunc(cue.variant!)) % 3 : 0
  const seed = Number.isFinite(cue.seed) ? cue.seed! | 0 : 173
  const reduced = options.reducedMotion === true
  const previousAlpha = ctx.globalAlpha
  const f: Fx = { c: ctx, u: progress, seed, variant, reduced,
    low: reduced || options.quality === 'low', alpha: previousAlpha * (reduced ? .61 : 1) }
  ctx.save()
  try {
    ctx.translate(x, y)
    ctx.scale(scale * (cue.facing === -1 ? -1 : 1), scale)
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalCompositeOperation = 'source-over'
    switch (kind) {
      case 'charge': charge(f); break
      case 'dash': sweep(f, false); break
      case 'backstep': sweep(f, true); break
      case 'slash': cut(f); break
      case 'heavy': heavy(f); break
      case 'impact': impact(f, false); break
      case 'hurt': impact(f, true); break
      case 'ultimate': ultimate(f); break
      case 'recovery': recovery(f); break
    }
  } finally { ctx.restore() }
}

export function renderVfx(ctx: Ctx, event: string, progress: number,
  origin: Readonly<{ x: number; y: number; scale?: number; seed?: number; variant?: number }>,
  direction: 1 | -1 = 1, reduced = false): void {
  drawVfx(ctx, { kind: event as VfxKind, progress, ...origin, facing: direction }, { reducedMotion: reduced })
}
