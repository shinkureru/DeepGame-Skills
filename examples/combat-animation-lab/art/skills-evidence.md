# Agent 01 · v1.1.0 router and actual art evidence

Base PR #3, `e49d16259b8b8d61570f8a7a6f3140eb6123020e`. Used the fixed v1.1.0 CLI and catalog. `router-art-results.txt` is captured command/stdout, including `validate` (45 PASS) and a real failed English interpretation. This is an actual offline routing test, not a claim that any host auto-loaded a skill.

| Routed skill | Applied action and artifact |
|---|---|
| `game-art-direction` | Locked one camera, color purpose, light/exposure, visual priorities and explicit rejection case. Wrote `ART_DIRECTION.md`; generated `model-sheet.png` on quiet slate with contrast and native-scale checks. Scope is one lab character, not an entire art bible or three production world kits. |
| `game-character-art` | Fixed head/shoulder/hip/sole alignment, right grip and three primary silhouette identifiers. Sculpted 103 custom mesh parts and contour details in Blender. Rendered face, same-scale side/back and 2.5D hero references. The three plates are orthographic views, not three independent character designs. |
| `game-3d-asset-pipeline` | Chose documented offline 2.5D conversion instead of GLB/FBX. Authored explicit 19-joint hierarchy, exact rest vectors, fixed game camera, transparent RGBA, no external images/libraries. Ran `verify_character.py` on reopened saved file and captured a non-rigid result: right elbow rotation moves blade tip 1.17377 m while the left wrist stays fixed. Source fixed neutral does not rely on CSS or a rotating PNG. |
| `game-lifecycle` | Router inferred this dependency for 3D. In this offline scope, kept authoring-only meshes and lights out of runtime and did not establish persistent render loops/listeners. Canvas runtime life cycle belongs to Agent 04 and was not independently verified here. |
| `game-art-review` | Explicit read-only route. Performed author self-review of fixed original, gray value, alpha dark/light, and silhouette. Found face occlusion in initial beauty pose, then reran review after the authoring adjustment. No claim of Agent 06 independence. |

## Actual checks

- Blender 4.3.2 Workbench headless renders resolved despite EGL context/cache warnings; PNGs exist, decoded and viewed.
- Source check: 19 pivots, 103 meshes, 65 curves, 23 materials, 0 linked libraries, 0 external image files, neutral Euler identity and exact rig parents, transparent fixed LabCamera.
- Output alpha bboxes at threshold alpha > 0 (L/T/R/B): front 512×512 176/52/334/468; right 512×512 136/52/457/468; back 512×512 178/52/336/468; hero 768×768 296/212/546/612. All have transparent margin (minimum 44 px across plates). Right and rear retain asymmetry; no mirrored assets.
- Hero pose original had blade obscuring one cheek; corrected beauty crop shows blade separately from face. 192×192 samples retain scarf, sword and head shape. Fine inlay is allowed to disappear at smallest scale.
- `character.blend` is intentionally neutral and separate from Agent 02's keyed rig and runtime sampling. No PBR export, hardware/FPS, deformation skin or alternate views asserted PASS.

## Boundary / gaps

- The English request “Make a 3D rig-ready model …” returned `clarify` because Blender and the spaced English 3D wording alone did not select the bilingual trigger. The scoped Chinese “用 Blender 製作 3D 模型供離線轉繪” selected 3D + lifecycle. Recommend adding narrow English authoring terms only when they co-occur with a model/rig and a tool, with negative examples to avoid routing generic “3D” or a named renderer.
- Routed art direction handles palette and projection, character art handles source and reference plates, and 3D handles topology/coordinates/transparent sampling. No duplicated mother asset. Runtime frame timing, VFX, sound, integration and independent tests belong to their agents; no changes to production skill files.
- A bigger project should add variant explorations before locking the art. This single-character lab prioritized actual editable authored assets and cross-agent integration over parallel concept collections.
