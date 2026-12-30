# Reproduce the Lab from its editable source

The source checkout is `examples/combat-animation-lab/`. Run commands from that directory. Verified Blender 4.3.2 Workbench, Python 3.12 with Pillow, Node 24.24.0, FFmpeg, Chromium 158/Playwright; installed Chromium/Playwright paths are environment-specific. `npm ci` needs access to the locked npm packages for source rebuild, but the generated standalone HTML runs without a server or Internet.

```sh
# 1. Rebuild the rest rig, optional view plates, and readback checks.
blender -b -t 4 --python-exit-code 1 --python art/build_character.py -- --output art/character.blend
blender -b art/character.blend -t 2 --python-exit-code 1 --python art/verify_character.py
# 2. Compile nine ranges of keyframed articulated poses, render offline, pack and verify the exact source PNGs.
mkdir -p work/ronin-frames
blender -b art/character.blend -t 4 -P anim/animate.py -- --output work/ronin-frames --size 320 --save anim/character-animated.blend
python anim/pack_atlas.py --frames work/ronin-frames --destination web/assets/character --evidence anim
# 3. Rebuild original SFX and procedural FX checks.
python audio/synthesize.py
node --test fx/test-effects.mjs
# 4. Local app source, Vite build, standalone offline artifact.
cd web
npm ci
npm test
npm run portable
# Open dist/Combat-Animation-Lab-1.0.html with a browser. No cloud service.
# 5. Only for QA: deterministic source-frame seek is enabled in a separate build.
npm run build:qa
LAB_DIST_DIR=dist-qa node scripts/portable.mjs
cd ..
# 6. Reproduce video from ACTUAL rendered browser canvas frame samples and the event-based original SFX timeline.
python audio/mix_demo.py --output work/combat-combo-lead.wav --report work/mix-check.json --lead-ms 1000
PLAYWRIGHT_MODULE=/your/local/playwright CHROMIUM_BIN=/your/local/chromium \
  node docs/capture-demo.cjs "file://$(pwd)/web/dist-qa/Combat-Animation-Lab-1.0.html" work/demo-sequence
ffmpeg -framerate 24 -i work/demo-sequence/frame-%04d.png -i work/combat-combo-lead.wav \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart -shortest Combat-Animation-Lab-1.0-Demo.mp4
```

The video adds 24 idle frames, then the 136-frame combo (including trailing idle); three impacts at output frames 56, 69, 86. The 24fps capture is not a performance benchmark. Actual same-environment 7-sample PNG rerender equality and exact cell readback are verified, not universal cross-hardware pixel identity. Browser does not run Blender. The QA-only interface is absent from production builds. Full source rebuild and browser evidence are separate from physical GPU/Windows/Safari/mobile device testing.

See each agent's `skills-evidence.md`, the independent report and associated test outputs. The old library version's test suite and original examples remain unmodified.
