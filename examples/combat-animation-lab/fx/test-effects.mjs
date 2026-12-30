/** Node recorder tests — presentational isolation and bounded draw work. */
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';

const js = await readFile(new URL('../web/fx.js', import.meta.url));
const { drawEffects } = await import('data:application/javascript;base64,' + js.toString('base64'));
const track = Object.freeze(Array.from({ length: 9 }, (_, i) => Object.freeze({
  guard: Object.freeze([620 + i * 1.8, 316 + i * 0.4]), tip: Object.freeze([650 + i * 5, 279 + i * 6])
})));
const state = (action, progress, extra = {}) => Object.freeze({
  action, progress, actorX: 590, actorY: 413, targetX: 738, targetY: 406, enabled: true,
  bladeTrack: track, ...extra,
});

function capture(input, layer, throwOn) {
  const ops = [];
  let depth = 0;
  const call = (name, ...args) => {
    assert.ok(args.every(x => !['number'].includes(typeof x) || Number.isFinite(x)),
      name + ' includes nonfinite arguments: ' + args);
    if (name === 'save') depth += 1;
    if (name === 'restore') depth -= 1;
    if (depth < 0) assert.fail('restore underflow');
    if (name === throwOn) throw new Error('simulated canvas error');
    ops.push([name, ...args]);
  };
  const ctx = new Proxy({}, {
    get: (_, prop) => (...args) => call(prop, ...args),
    set: (_, prop, value) => { call(prop, value); return true; },
  });
  try {
    drawEffects(ctx, input, layer);
  } finally {
    assert.equal(depth, 0, 'balanced save/restore');
  }
  return ops;
}

const countDraws = ops => ops.filter(([type]) => type === 'stroke' || type === 'fill').length;

test('disabled, idle, return, invalid states do not touch Canvas', () => {
  for (const value of [undefined, state('hit1', 0.5, { enabled: false }), state('idle', 0.5),
    state('return', 0.5), state('constructor', 0.5), state('hit2', NaN), state('charge', 0.5, { actorX: Infinity })])
    assert.deepEqual(capture(value), []);
  assert.deepEqual(capture(state('hit1', 0.5), 'unknown'), []);
});

test('seek/replay is value-deterministic and input is read-only', () => {
  const sample = state('hit3', 0.57);
  const first = capture(sample);
  capture(state('dash', 0.41));
  capture(state('hit3', 0.11));
  capture(state('hit3', 0.75));
  assert.deepEqual(capture(sample), first);
  assert.ok(countDraws(first) > 10);
});

test('ground effects stay under; contact before/on/after exact contact sample', () => {
  assert.equal(countDraws(capture(state('charge', 0.45), 'over')), 0);
  assert.ok(countDraws(capture(state('charge', 0.45), 'under')) >= 4);
  for (const [clip, at] of [['hit1', 6 / 13], ['hit2', 5 / 13], ['hit3', 8 / 17]]) {
    assert.equal(countDraws(capture(state(clip, at - 0.00001), 'over')), 0);
    assert.ok(countDraws(capture(state(clip, at), 'over')) > 8);
    assert.equal(countDraws(capture(state(clip, 1), 'over')), 0);
  }
  assert.ok(countDraws(capture(state('hit1', 0, { hitProgress: 0 }))) > 8);
  assert.equal(countDraws(capture(state('hit2', 0.4, { hitProgress: 0.6 }), 'over')), 0);
});

test('only the six most recent valid samples draw, never full-stage vectors', () => {
  const at = 8 / 17;
  assert.equal(countDraws(capture(state('hit3', at), 'under')), 10);
  const jump = [{ guard: [3, 5], tip: [9, 100] }, { guard: [600, 410], tip: [740, 464] }];
  assert.equal(countDraws(capture(state('hit3', at, { bladeTrack: jump }), 'under')), 0);
  const broken = [{ guard: [3, 5], tip: [NaN, 100] }, null];
  assert.equal(countDraws(capture(state('hit3', at, { bladeTrack: broken }), 'under')), 0);
  assert.equal(countDraws(capture(state('hit3', at, { bladeTrack: undefined }), 'under')), 1);
});

test('reduced motion retains cues, not strokes or full particles', () => {
  const sample = state('hit3', 8 / 17, { reducedMotion: true });
  assert.equal(countDraws(capture(sample, 'under')), 0);
  assert.equal(countDraws(capture(sample, 'over')), 6);
  assert.equal(countDraws(capture(state('dash', 0.3, { reducedMotion: true }), 'under')), 1);
});

test('worst case at most 23 paints per scene frame, and state restored on exception', () => {
  let max = 0;
  for (const clip of ['idle', 'charge', 'dash', 'hit1', 'hit2', 'hit3', 'recover', 'backstep', 'return']) {
    for (let i = 0; i <= 100; i++) {
      max = Math.max(max, countDraws(capture(state(clip, i / 100))));
    }
  }
  assert.equal(max, 23);
  assert.throws(() => capture(state('hit1', 0.52), 'all', 'stroke'), /simulated canvas error/);
});
