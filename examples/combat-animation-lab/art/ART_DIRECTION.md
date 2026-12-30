# Art direction v1.0 · 潮璃 / Tideglass Ronin

A disciplined, sea-road fantasy duelist. The 2.5D image uses non-pixel shaded 3D forms: ink-indigo hair, layered jade lacquer, asymmetric right lamellar shoulder, double split coat and a pale trailing scarf. The sword is original recurved dawn steel with a brass guard and restrained tide marks. There are no purchased or copied models, textures, poses or named characters. The blade is a fictional visual asset, not a fabrication design.

## Locked identity and staging

| Keep fixed | Art spec |
|---|---|
| Camera and scale | +Z up, +X forward, right is −Y; 2.10 m authored proportion, about 6.0 heads. Orthographic camera (4, −8, 5.4), target (0, 0, 1.15), scale 3.9. The stage owns ground displacement. Never mirror to fake opposite poses. |
| Silhouette | Ink crest at the head, pale scarf sweep, double jade skirt, right-handed blade. Flat apron or extra-wide pauldrons would erase hip/knee articulation; separate coat pivots preserve the lower-body read. |
| Lighting | Fixed Blender Workbench studio lighting/cavity without shot-by-shot relight. Workbench render only; alternate area lights in scene are optional authoring aids, not baked EEVEE rays. Scene view transform Standard. No baked VFX or opponent/screen-space effects. |
| Values | Jade `#358B86` is costume identity, brass `#C78D50` is small structural trim, iron `#202433` separates cloth from skin, linen `#F3E2C5` marks neck and scarf, steel `#81AAB3` defines the blade. Stage near the silhouettes should stay low-detail; avoid painting every ornament bright. |
| Animation handoff | Genuine articulated torso, head, elbows, knees, feet, blade grip and secondary garment pivots. Meshes are hard-bound by object parent, not a weighted deforming skin. Reference model is neutral and authoring-only; runtime gets rendered pose samples. |

The reference sheet compares front, weapon-arm side, rear, and fixed game-angle render, plus actual sampling against dark/light/gray/background silhouette. A first beauty pose crossed the face with the sword; rejected. The replacement beauty pose points the blade away from the face and preserves the right-hand read. The pose change did not modify `character.blend` or the animation rest contract. Angle changes in front/side/back diagnostic plates are not runtime camera changes. The same material and contour asset comes from one scene for all views.

## Build / readback

Requires Blender 4.3.2 (verified headless Workbench) and optionally Python + Pillow for the contact sheet. From this directory:

```sh
blender -b -t 4 --python-exit-code 1 --python build_character.py -- --output character.blend
blender -b character.blend -t 4 --python-exit-code 1 --python render_art_plates.py -- plates
python compose_model_sheet.py plates model-sheet.png
blender -b character.blend -t 2 --python-exit-code 1 --python verify_character.py
```

Copy `plates/beauty.png` over `beauty.png` only to refresh the art preview. Blender writes no source changes while rendering plates. Intended output is an editable object rig and offline RGBA frames, not a realtime GLB or guarantee of a native 60 FPS render. A 19-pivot source and view bounds are verified; no skin-deformation, export to glTF/FBX, or host mobile GPU validation was executed in this part.
