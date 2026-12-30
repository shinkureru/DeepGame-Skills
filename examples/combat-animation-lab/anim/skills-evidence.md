# Agent 02 | Articulated animation and atlas

## Exact Router evidence

Test basis: DeepGame Skills v1.1.0, PR #3 commit `e49d16259b8b8d61570f8a7a6f3140eb6123020e`.
The root staged the changed Router/catalog/skill sources from this commit. Local readback: Router source blob `3b7bcc06d319b5d2a970dd7e4c860fe8717c2f7f`; skills index blob `13ee82fb2ffbc9eaa20d1f8dae5030d40a797160`; `validate`: PASS, 45 skills.

These were run inside the staged skill repository, separate from the production Lab folder:

```sh
python scripts/deepgame.py validate
python scripts/deepgame.py route --request 'Build a Blender rigged fantasy swordfighter skeletal animation and 2.5D sprite atlas, realistic anticipation and recovery, directional animation sampling and transparent frames; independently verify animated asset integrity' --phase production --platform web
python scripts/deepgame.py route --request 'Build Blender 3D asset and sprite sheet texture atlas export with pivot and RGBA' --phase production --platform web
python scripts/deepgame.py route --request 'Create skeletal anime combat choreography for an original swordsman; produce a separate Blender pre-rendered atlas and verify input-to-pose timing' --phase production --platform web
```

| Skill | What was actually done | Files/evidence |
|---|---|---|
| `game-animation-pipeline` | Agreed with art/web on the 19-pivot bind, axes, camera, isolated horizontal stage locomotion, 9 clip ranges and 3 markers; authored attack arcs and distinct backward leap before readback. Analytic IK calculates knee/elbow bends at **each** 24 Hz sample; world-space wrist controls weapon angle independent of the arm. Body, feet, shoulders, coat, scarf and blade genuinely change 3D transforms. Quantized contacts drive FX/audio only. | `choreography.py`, `animate.py`, `character-animated.blend`; contact samples at local frames 6, 5, 8; contact sheet and validation. |
| `game-3d-asset-pipeline` | The authoring scene is preserved. Validate exact parent links, world rest pivot positions and camera before writing animation keys; keep one projection, material, light and frame across the 2.5D run. Render transparent RGBA from Blender 4.3.2 rather than shipping an unverified GLB. Test initial render before the full export. | `../art/rig-contract.json`, `character-animated.blend`, `animation-validation.json` |
| `game-sprite-pipeline` | Baked untrimmed fixed-size sprites; no recenter, no mirror. Ground/guard/tip/foot samples come from the Blender camera projection, not hand-entered positions. Pack 12 columns × 12 rows; exact source-vs-decoded RGBA readback per cell, alpha-border assertion, contact/pose variation, adjacent seam check. | `pack_atlas.py`, `../web/assets/character/manifest.json`, `../web/assets/character/atlas.png`, `pose-contact-sheet.png` |
| `game-lifecycle` | Ownership split: short-lived offline Blender process owns rendering; one immutable runtime atlas and timing table; no per-frame Blender, listeners, external URLs, per-clip image requests or shadow FX baked into the character. Browser cleanup and RAF belong to Agent 04; verify via their test rather than claiming this offline pipeline tested browser life cycles. | manifest plus browser/QA report |

The first Router pass returned animation/lifecycle only. The explicitly named export deliverable returned sprite/3D/lifecycle; the broader natural-language variant returned **clarify**. No rules were rewritten, no all-skill fallback was applied, no skill was automatically installed. Combining the narrow passes avoided loading pixel-art, card art, 3D runtime or engine adapters. There was no instruction conflict after the fixed handoff; the separate in-place renderer and Canvas controller each own a different transform. Improvement: add a bounded "pre-rendered atlas", "骨架戰鬥動作轉繪" or "bake transparent animation frames" trigger plus cross-skill pivot/marker handoff schema. Keep Blender authoring distinct from live 3D engines.

## Production/rebuild

From the Lab directory, with local Blender 4.3.2, Python 3.12 and Pillow 13:

```sh
# The original art source can also be regenerated using art/build_character.py.
mkdir -p work/ronin-frames
blender -b art/character.blend -t 4 -P anim/animate.py -- \
  --output work/ronin-frames --size 320 --save anim/character-animated.blend
python anim/pack_atlas.py --frames work/ronin-frames \
  --destination web/assets/character --evidence anim
```

Workbench uses the original scene's materials, ortho camera and 16-sample AA. Workbench/EGL diagnostics appeared under the sandbox's software renderer; PNGs were nonetheless rendered and re-read. No temporal/optical-flow AI interpolation: explicit timing curves interpolate actual joint transforms at 24 Hz. In-app drawing may refresh at 60 FPS without fabricating halfway sprites. Materials and animation are editable, with explicit clip/contact timeline markers. No third-party animation or image sources.

### What cannot be inferred from the tests

Readback is the local render and Canvas-source contract, not a claim of cross-GPU PNG bit identity, exact foot-to-ground mesh collision, real-device FPS, a complete game hitbox system, or post-launch release approval. Foot projections use the rig's rest ankle-to-sole offset, not physics contact sensors. The farther IK reach is clamped to preserve bone lengths; target clamp maxima are recorded in the measurement file. Ground-plane progress is controlled by the demo in the browser, and a fast stylized dash is not a motion-capture walk cycle.
