# 回饋與效能對照

- **兩組驗證。** gameplay trace 比較 hit ID、state、damage 結果，GPU/viewport capture 比較同一事件看到的 cue；版本更換若只做 presentation，前者不改變。兩個事件同 tick 檢查視覺降載、重要 cue 不被覆蓋。
- **相機驗收。** 測入口、緊貼地圖邊界、快速反向、縮放、長時間 culling、重新開場；world-space 與 overlay HUD 分層，圖片降低特效後位置或資訊不應改變。
- **Shader 與材質。** 使用 linear lighting pipeline 與正確 input/output color space；base color／emissive 與 data maps 不同處理。載入 shader warmup 只在可控載入段，且記錄 device/driver；shader 預熱方式按引擎與 renderer，不套通用固定時間。
- **GPU 對照。** 同場景暫停效果、固定相機、只降 DPR／render scale、只關掉一項後處理，比較 CPU／GPU frame（有數據時）及畫質。32-bit Float 格式、MSAA、full-screen passes 與大面積 alpha 都需量測，不一刀切。
- **工具。** Web 使用瀏覽器 Performance；原生用目標引擎 profiler、RenderDoc（支援 API／平台）或原生 GPU profiler，版本和適用範圍分開。GPU 模擬結果與真機標記不混；不在多人正式場擅自注入 capturer。

來源：[Three.js 色彩管理](https://threejs.org/manual/pages/color-management.html) · [Godot 4.5 rendering architecture](https://docs.godotengine.org/en/4.5/engine_details/architecture/internal_rendering_architecture.html) · [Epic Niagara effect budgeting](https://dev.epicgames.com/documentation/en-us/unreal-engine/performance-budgeting-using-effect-types-in-niagara-for-unreal-engine) · [RenderDoc](https://github.com/baldurk/renderdoc) · [Xbox XAG 117 減少動態干擾](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117)。
