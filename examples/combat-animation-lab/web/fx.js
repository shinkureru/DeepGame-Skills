/*
 * Combat Animation Lab — deterministic Canvas presentation only.
 * No listeners, clocks, particle allocation, gameplay mutations, or hit detection.
 * Draw 'under' before sprites and 'over' after. Default 'all' supports a single pass.
 * Coordinate space: logical stage pixels.
 */
const PI = Math.PI;
const TAU = PI * 2;
const CAST = '#97d7d3';
const ICE = '#b9f7ed';
const TEAL = '#4aa7a3';
const GOLD = '#f4b77c';
const WHITE = '#fff0cb';
const DUST = '#d5ad84';
// Contact sample / (N - 1); caller-provided normalized contact takes priority.
const HIT = Object.freeze({ hit1: 6 / 13, hit2: 5 / 13, hit3: 8 / 17 });

const clamp = n => Math.max(0, Math.min(1, n));
const finite = Number.isFinite;
const alpha = (ctx, value) => { ctx.globalAlpha = clamp(value); };
const smooth = t => { const q = clamp(t); return q * q * (3 - 2 * q); };
const envelope = (t, from, attack, to) => {
  const rise = attack > from ? smooth((t - from) / (attack - from)) : Number(t >= attack);
  const fall = to > attack ? 1 - smooth((t - attack) / (to - attack)) : Number(t <= attack);
  return rise * fall;
};
const mix = (a, b, t) => a + (b - a) * t;
const hash = i => { const x = Math.sin(i * 37.173 + 5.231) * 9321.713; return x - Math.floor(x); };

function line(ctx, x1, y1, x2, y2, color, width, a) {
  if (a <= 0) return;
  alpha(ctx, a);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function ellipse(ctx, x, y, rx, ry, from, to, color, width, a) {
  if (a <= 0 || rx <= 0 || ry <= 0) return;
  alpha(ctx, a);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, from, to);
  ctx.stroke();
}

function diamond(ctx, x, y, r, color, a) {
  if (a <= 0 || r <= 0) return;
  alpha(ctx, a);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - r, y);
  ctx.lineTo(x, y - r * 1.6);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x, y + r * 1.6);
  ctx.closePath();
  ctx.fill();
}

function charge(ctx, x, y, p, reduced) {
  const ring = envelope(p, 0.02, 0.60, 1.035);
  const r = mix(47, 27, smooth(p));
  ellipse(ctx, x, y - 3, r, r * 0.29, 0, TAU, TEAL, 1.15, ring * 0.34);
  if (reduced) return;
  const spin = p * 1.55;
  ellipse(ctx, x, y - 3, r + 4, r * 0.31 + 1.6, spin, spin + 1.35, ICE, 1.05, ring * 0.64);
  ellipse(ctx, x, y - 3, r + 4, r * 0.31 + 1.6, spin + PI, spin + PI + 1.35, CAST, 1.05, ring * 0.5);
  // Four shrinking wisps are drawn underneath, with no emitter state.
  for (let i = 0; i < 4; i++) {
    const a = spin + i * TAU / 4;
    const dx = Math.cos(a), dy = Math.sin(a);
    const wobble = Math.sin(p * TAU + i) * 3;
    line(ctx, x + dx * (r + 6), y - 4 + dy * 12 + wobble,
      x + dx * r, y - 4 + dy * 11 + wobble, ICE, 0.95, ring * 0.6);
  }
}

function travel(ctx, x, y, p, direction, reduced) {
  const o = envelope(p, 0, 0.26, 1.04);
  ellipse(ctx, x - direction * (12 + p * 14), y - 2, 15 + p * 19, 3.5 + p * 3,
    0.12, PI - 0.12, DUST, 1.0, o * 0.32);
  if (reduced) return;
  for (let i = 0; i < 6; i++) {
    const spread = hash(i + 12);
    const dx = direction * (11 + spread * 36 + p * 30);
    const dy = (hash(i + 53) - 0.5) * 18;
    line(ctx, x - dx, y - 4 + dy, x - dx - direction * (5 + 13 * spread),
      y - 3 + dy * 0.91, i < 3 ? CAST : DUST, 0.75 + spread * 0.7, o * (0.23 + spread * 0.25));
  }
}

function settle(ctx, x, y, p, strength) {
  const o = envelope(p, 0.03, 0.21, 0.77) * strength;
  ellipse(ctx, x, y - 2, 8 + p * 21, 2.8 + p * 4, 0.12, PI - 0.12, DUST, 0.85, o * 0.31);
  ellipse(ctx, x, y - 2, 5 + p * 19, 1.9 + p * 3, PI + 0.4, TAU - 0.4, CAST, 1.05, o * 0.24);
}

function point(p) {
  return Array.isArray(p) && p.length >= 2 && finite(p[0]) && finite(p[1]);
}

function ribbonPair(ctx, older, newer, opacity, third) {
  if (!older || !newer || !point(older.guard) || !point(older.tip) || !point(newer.guard) || !point(newer.tip)) return false;
  const A = older.guard, B = older.tip, C = newer.guard, D = newer.tip;
  // A wrap/cut in tracking cannot make an accidental full-stage triangle.
  const dx = B[0] - D[0], dy = B[1] - D[1];
  const blade = Math.hypot(D[0] - C[0], D[1] - C[1]);
  // Largest authored 24 Hz tip step is 119.08 asset px (~131 stage px
  // at 1.10x); leave room for the small concurrent stage displacement.
  if (dx * dx + dy * dy > 148 * 148 || blade < 6 || blade > 180) return false;
  alpha(ctx, opacity * 0.32);
  ctx.fillStyle = third ? '#b5896e' : TEAL;
  ctx.beginPath();
  ctx.moveTo(mix(A[0], B[0], 0.74), mix(A[1], B[1], 0.74));
  ctx.lineTo(B[0], B[1]);
  ctx.lineTo(D[0], D[1]);
  ctx.lineTo(mix(C[0], D[0], 0.69), mix(C[1], D[1], 0.69));
  ctx.closePath();
  ctx.fill();
  line(ctx, B[0], B[1], D[0], D[1], third ? WHITE : ICE, 0.9, opacity * 0.85);
  return true;
}

function bladeRibbon(ctx, track, p, contact, x, y, targetX, third) {
  const a = envelope(p, Math.max(0, contact - 0.18), contact, Math.min(1.12, contact + 0.4));
  if (a <= 0) return;
  // Only draw a few previous projected grip/tip pairs; never use a ghost sprite.
  let hadTrack = false;
  if (Array.isArray(track)) {
    const count = Math.min(track.length, 6);
    const offset = track.length - count;
    for (let i = 1; i < count; i++) {
      hadTrack = ribbonPair(ctx, track[offset + i - 1], track[offset + i],
        a * (0.26 + 0.63 * i / count), third) || hadTrack;
    }
  }
  if (hadTrack || (Array.isArray(track) && track.length > 0)) return;
  // Minimal no-tracking fallback accent stays at the striking edge of the frame.
  const sign = targetX < x ? -1 : 1;
  const xs = x + 52 * sign;
  alpha(ctx, a * 0.37);
  ctx.strokeStyle = third ? WHITE : ICE;
  ctx.lineWidth = 1.05;
  ctx.beginPath();
  ctx.moveTo(xs - sign * 10, y - 61);
  ctx.quadraticCurveTo(xs + sign * 19, y - 78, xs + sign * 33, y - 72);
  ctx.stroke();
}

function contactBurst(ctx, x, y, p, at, variant, reduced) {
  const q = (p - at) / (variant === 3 ? 0.42 : 0.37);
  if (q < 0 || q > 1) return;
  const tail = (1 - q) ** 2;
  const count = reduced ? 3 : (variant === 3 ? 10 : 8);
  diamond(ctx, x, y, (variant === 3 ? 6 : 5) * tail, WHITE, 0.82 * tail);
  // A small cross mark also works as a non-color-only impact cue.
  line(ctx, x - 9 * tail, y, x + 9 * tail, y, WHITE, 1, tail * 0.73);
  line(ctx, x, y - 10 * tail, x, y + 10 * tail, WHITE, 1, tail * 0.73);
  for (let i = 0; i < count; i++) {
    const seed = i + variant * 41;
    const angle = i * TAU / count + hash(seed) * 0.32;
    const ux = Math.cos(angle), uy = Math.sin(angle);
    const rad = (reduced ? 4 : 6) + (reduced ? 11 : 32) * q * (0.6 + hash(seed + 30));
    const len = (i % 3 === 0 ? 9 : 5.8) * tail;
    const sx = x + rad * ux, sy = y + rad * uy * 0.72 + q * q * 8;
    line(ctx, sx, sy, sx + ux * len, sy + uy * len * 0.72, i < 3 ? WHITE : GOLD, 1, tail * 0.78);
  }
}

/**
 * state: action string, normalized progress, logical actor/target foot positions,
 * enabled boolean; optional hitProgress, bladeTrack, reducedMotion,
 * contactX/contactY (projected target contact), elapsed, duration, totalTime.
 * A state input may be reused by the caller. This function never retains it.
 */
export function drawEffects(ctx, state, layer = 'all') {
  if (!state?.enabled || (layer !== 'all' && layer !== 'under' && layer !== 'over')) return;
  const { action, actorX: x, actorY: y, targetX, targetY, progress } = state;
  if (!finite(x) || !finite(y) || !finite(progress)) return;
  if (action === 'idle' || action === 'return') return;
  if (!Object.hasOwn(HIT, action) && action !== 'charge' && action !== 'dash' && action !== 'recover' && action !== 'backstep') return;
  const tx = finite(targetX) ? targetX : x + 100;
  const ty = finite(targetY) ? targetY : y;
  const p = clamp(progress), reduced = state.reducedMotion === true;
  const dir = tx >= x ? 1 : -1;
  ctx.save();
  try {
    ctx.lineCap = 'round';
    ctx.globalCompositeOperation = 'source-over';
    if (layer !== 'over') {
      if (action === 'charge') charge(ctx, x, y, p, reduced);
      else if (action === 'dash' || action === 'backstep') travel(ctx, x, y, p, action === 'dash' ? dir : -dir, reduced);
      else if (action === 'recover') settle(ctx, x, y, p, 0.75);
    }
    if (Object.hasOwn(HIT, action)) {
      const at = finite(state.hitProgress) ? clamp(state.hitProgress) : HIT[action];
      if (layer !== 'over' && !reduced) bladeRibbon(ctx, state.bladeTrack, p, at, x, y, tx, action === 'hit3');
      if (layer !== 'under') contactBurst(ctx, finite(state.contactX) ? state.contactX : tx - 17 * dir,
        finite(state.contactY) ? state.contactY : ty - 68, p, at, action === 'hit3' ? 3 : action === 'hit2' ? 2 : 1, reduced);
    }
  } finally {
    ctx.restore();
  }
}
