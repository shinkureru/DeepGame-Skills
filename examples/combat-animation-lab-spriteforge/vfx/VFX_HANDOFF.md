# Storm Blade / 2D effect pass

Original procedural effect art and TypeScript renderer for DeepGame × Sprite
Forge. No copied assets, pre-rendered character frames, external model, image
generation, shader engine, or extra rendering dependencies. The **actor sheet
and VFX are different layers**. This pass is not described as Sprite Forge output.

## Integration contract

`vfx.ts` exports `VFX_DURATION_MS`, types `VfxKind`, `VfxCue`, `VfxOptions`
and `drawVfx(ctx, cue, opts?)`. It saves/restores Canvas state and uses the overlay’s current path as scratch. It also provides the integration adapter
`renderVfx(ctx, kind, progress, origin, direction, reduced)`.

- Game coordinates, x/y at middle of torso or weapon contact (never feet).
  Scale is the ratio of standing actor height in game pixels to 240 px.
  `facing` defaults to `1`; `-1` mirrors the effect without mutating the actor.
- Caller owns the transparent overlay, camera transform, time, clock
  suspension, active effects (max 3 in the benchmark) and clear. Renderer
  creates no persistent textures, timers, listeners, globals, or RNG state.
  Painter order: stage, enemies/actor, localized VFX, UI. Place strike cues
  in front of the actor; do not use VFX to stand in for body animation.
- `progress` is normalized `[0,1)`. End and invalid inputs are a no-op.
  Default lifetime is an *effect* lifetime, not a sprite playback speed.
  `seed` determines stable variation; `variant` 0/1/2 selects slash geometry.
- `quality: 'low'` drops outer caustics, secondary paths and about half
  the sparks/plates. `reducedMotion: true` includes low quality, freezes
  bolt jitter, calms shard motion and reduces effect alpha. Caller should
  also suppress camera shake and offer an entirely off toggle; no visual
  claim if a target device was not actually measured.

## Cue map

| Cue | Recommended anchor | Visual construction | Lifetime |
|---|---|---|---:|
| charge | actor torso | coalescing particles, blue discharge, orbit ring fragments | 850 ms |
| dash | actor torso | tapered horizontal lanes, directional bolt and sparks | 260 ms |
| slash | actor torso slightly forward | hand-shaped tapered Bézier crescent, gradient caustic, 3 variants | 350 ms |
| heavy | actor hips at landing/contact | descending diagonal crescent, ground compression rings, debris | 545 ms |
| ultimate | actor torso slightly forward | staged diagonal rift, separated glass facets, branching lightning and sword edge | 1250 ms |
| impact | contact | restrained star/hit spark with layered size envelopes | 320 ms |
| backstep | actor torso | reverse streaks, fewer/shorter tails | 290 ms |
| hurt | target torso | smaller localized hit indicator | 260 ms |
| recovery | weapon side of actor | residual fading sparks | 350 ms |

Timing is derived from the clip's simulation/event progress, not wall clock.
The layer does not issue damage, play audio, or decide hit stop. Authored
particle limits (worst concurrent per single cue): 61 spark/shard instances
for ultimate, 39 for heavy, 34 for impact, 20 slash, 17 charge, 12 dash
and backstep, 10 hurt, 9 recovery. Low quality caps ultimate at 32.
Fixed short bolt segments, no per-particle blurred shadows or full-viewport
image buffers/shaders; glow uses bounded radial gradients.

## Actual DeepGame Skills use

Pinned DeepGame Skills v1.1.0 base from release-development commit
`e49d16259b8b8d61570f8a7a6f3140eb6123020e`. Actual Router command
(run against local downloaded pin):

```bash
python3 scripts/deepgame.py route --request '戰鬥特效、著色器、粒子、手機效能、效能分析；不部署' --engine pixijs --engine-version 8 --platform mobile
```

See `router-vfx.json`: selected game-mobile-optimization,
game-performance-profiling, game-rendering-feedback, game-pixijs,
game-lifecycle; no missing skills and no deploy. Applied the rendering
feedback cue-to-time mapping and independently switchable layers; profiling
warm benchmark with identical seed/scenario in both quality modes and
recorded tail timing instead of claiming game FPS; Pixi/lifecycle division
keeps one caller-controlled ticker and owns no global resources; mobile
quality path minimizes primitive counts and movement.

## Reproduce the visual and timing verification

Requirements: Node 24, TypeScript compiler, Playwright Core, Chromium.
No external requests. From this directory:

```bash
tsc vfx.ts --target ES2022 --module ES2022 --lib ES2022,DOM --strict --skipLibCheck --outDir validation
DEEPGAME_PLAYWRIGHT_CORE=/absolute/path/to/node_modules/playwright-core \
DEEPGAME_CHROMIUM_EXECUTABLE=/absolute/path/to/chromium \
node validation/verify-vfx.mjs
```

The checker opens one ephemeral loopback port and actual Chromium, renders
a high-contrast nine-cue visual contact sheet, and performs pixel-based
determinism, movement, chosen seed, mirror, opacity / reduced and end
checks, plus context state restoration and invalid-input rejection. The
benchmark measures the local Chromium Canvas 2D VFX pass only, with one
pixel synchronization after three overlapping effects (1280×720 plus a smaller overlay). It does
not measure WebGL/Pixi/audio compositing, real device GPU, actual mobile
refresh or cross-browser performance. See `validation/vfx-checks.json`
and `validation/vfx-plates.png`.


Latest run: Headless Chromium 159.0.8154.112, Debian Linux, shared virtual
host, explicitly `willReadFrequently: true` software/readback path, fixed
seed 417; 12 warm-up samples and 88 measured samples per row.

| Software overlay | Backing buffer | p50 ms | p95 ms | max ms |
|---|---:|---:|---:|---:|
| high, 3 overlapping cues | 1280×720 | 13.6 | 28.7 | 39.6 |
| low, 3 overlapping cues | 1280×720 | 11.5 | 21.9 | 41.5 |
| low, 3 overlapping cues, overlay only | 800×450 | 7.8 | 13.5 | 115.3 |

The low-buffer p95 is within a standalone 16.7 ms target but the software
max spike and the missing actor/stage/audio budget rule out a claim of
locked 60 FPS. Keep live readback disabled; preserve actor texture quality,
cap active overlap, and lower **only** the overlay backing buffer for
small/reduced profiles. Desktop GPU, real mobile and Safari: NOT RUN here.
Measured total reduced-mode alpha decreased by 39.3–64.8% across the nine
cues at the same measured progress; flashes stay localized.
