# 相容性與代價

| 使用場景 | 驗證重點 |
|---|---|
| Blender 4.5 LTS → glTF 2.0 | Principled/PBR 可轉換節點、UV、axis、units、動畫 constraints 烘焙。導出一次最小樣本，不假定 DCC 所有 shader node 都可移植。 |
| Three.js r188 GLTFLoader | 條件使用 DRACO/KTX2/Meshopt 並核對版本；載入器與壓縮器需相配。離場依所有權 dispose geometry/material/texture；定向釋放不再用的 ImageBitmap 僅在無共享擁有者時執行。Video/ImageBitmap 與 DOM 物件另按實際來源清理。 |
| Godot 4.5 | glTF 是推薦路徑之一；FBX 預設 ufbx，舊案的 FBX2glTF 是不同依賴。測 inherited scene、Skeleton、animation、reimport 設定不覆寫改作內容。 |
| Unity 6000.0／Unreal 5.9 | 匯入流程跟現有管線走。Unity 6 對 glTF 用既有核准套件測相容，不假設 base editor 支援所有 extension；Epic 的 FBX pipeline 標註 FBX 2020.2，目標專案另核對版本。 |

- 估算單張 2048×2048 RGBA8 基礎 level 16 MiB；方形全 mip 鏈約 21.3 MiB（不含額外 staging、driver overhead 或壓縮）。PNG／GLB 檔案小不代表紋理顯存低。
- 低階裝置的「GPU 支援壓縮格式」與「loader 可指定策略解碼」分開驗證。啟用 KTX2/Basis、DRACO 或 Meshopt 候選時測下載、transcode/decode、upload 與首幀，不能把網路較快等同 GPU 較快。
- WebGL dispose 後部分 engine 內建快取可能合理留存；檢查是否上升後穩定及可重用，不假定計數必回零。不能用 DevTools JS heap 直接當 GPU 記憶體。
- 測資產 ID、scene/version 替換、慢請求、未支援 extension、丟失貼圖、關閉再開及上一版可回退。封裝內不引入未知外部 URI。

來源：[Khronos glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html) · [glTF Validator](https://github.com/KhronosGroup/glTF-Validator) · [glTF Transform](https://gltf-transform.dev/cli) · [Three.js GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html) · [Three.js 清理](https://threejs.org/manual/pages/how-to-dispose-of-objects.html) · [Godot 4.5 3D 格式](https://docs.godotengine.org/en/4.5/tutorials/assets_pipeline/importing_3d_scenes/available_formats.html) · [Epic FBX 5.9](https://dev.epicgames.com/documentation/unreal-engine/fbx-content-pipeline)。
