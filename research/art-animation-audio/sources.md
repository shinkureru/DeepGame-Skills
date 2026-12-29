# 素材、動畫、音訊及呈現研究

查閱日期：2026-12-29（台灣）。此章只登錄實際查閱的候選。GitHub commit、release 與 API metadata 是來源定位與維護訊號，不證明可直接採用、程式安全或產品可執行。版本用於劃界，可比網站預設的最新手冊舊。所有用途為本專案原創撰寫；沒有轉載外部程式、圖像、聲音、資料檔或整份文件。

## 決策與驗證口徑

- **ADOPT**：採用標準介面或可選的正規工具做法，**不是**把 upstream 安裝進使用者環境或隨 ZIP 分發。**ADAPT**：只在流程層原創轉化，沒有複製處理腳本。**REFERENCE**：查閱不依賴。**REJECT**：不引入，保留決策理由。**UNVERIFIED**：缺少證據，不能反推不存在。
- 下列公開頁面或 commit 內容為 **PASS（文件存在及內容佐證）**，不等於實機 PASS；工具、外部安裝、外網 API、素材製作與硬體 profiling 一律 **NOT RUN**，除非整合測試報告另外記錄方法及證據。
- 除另註外，參考頁無 runtime 依賴、不需要 MCP、CLI 或外部權限。由 agent 主動查閱需網路，安裝 Skill 和本地使用不用網路。外部程式／工具一律另外核准、查鎖版本與來源，不能將 README 當命令表執行。

## 規格、素材權利與作者工具

| 來源｜分類 | 固定基準／維護及授權 | 價值、適用邊界、額外工具 |
|---|---|---|
| [Khronos glTF 2.0](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html)｜ADOPT | [來源 748284ce8a88a147e7369ac404963d561a80b44f](https://github.com/KhronosGroup/glTF/tree/748284ce8a88a147e7369ac404963d561a80b44f)，commit 2026-12-22；[分檔授權](https://github.com/KhronosGroup/glTF/blob/748284ce8a88a147e7369ac404963d561a80b44f/LICENSE.adoc) 含 CC-BY-4.0（規格來源）、Apache-2.0（scripts）、不同 extension 條款。 | 採用 GLB/glTF 資產驗證語意；標準合格不代表目標 loader 擴充支援。GitHub release v1.0-draft2 是歷史發行，不能當 2.0 規格版本。 |
| [glTF Validator](https://github.com/KhronosGroup/glTF-Validator/tree/40a561dad1bfaee4f1adbcb3d0fb0718fdf6b200)｜ADOPT（可選） | 40a561dad1bfaee4f1adbcb3d0fb0718fdf6b200，commit 2026-11-24；Apache-2.0，release latest 未回傳可用標籤。 | 驗證 glTF 2.0/GLB schema、buffer、animation、extension 部分判定。Node/Dart/二進位等按已批准方式使用；也有網頁版，但未授權不得送私人檔案；不將驗證結果冒充引擎渲染。 |
| [glTF Transform](https://gltf-transform.dev/cli)｜ADAPT | [c5cfdeb0d57162b4d920104d2e8c203331f2810b](https://github.com/donmccurdy/glTF-Transform/tree/c5cfdeb0d57162b4d920104d2e8c203331f2810b)，commit 2026-12-10；MIT，沒有以 GitHub latest API 驗證 release。 | Node/CLI 最佳化 GLB、mesh/texture；部分壓縮要 addon/tool。只在目標 decoder 支援且量測獲益時採用專案既有鎖版本；不內建 CLI 或任何下載。 |
| [Blender 4.5 LTS](https://www.blender.org/releases/4-5/)｜REFERENCE | 4.5.0 source 8cb6b388974a817afedf1317ce26f0c75aa5f181；[軟體版權](https://www.blender.org/about/license/) GNU GPL；[手冊授權](https://docs.blender.org/manual/en/4.5/copyright.html) 與軟體授權分開。4.5 LTS 家族，不宣稱它是當日最新 major／patch。 | 3D、rig、IK/FK、動畫匯出與像素離線轉繪。Optional editor／CLI；bpy/FBX/glTF 行為按版本。專案不內建 Blender 或執行第三方 .blend 內嵌腳本。 |
| [Aseprite](https://github.com/aseprite/aseprite/releases/tag/v1.3.18.7)｜REFERENCE | v1.3.18.7，release 2026-12-15；[EULA](https://github.com/aseprite/aseprite/blob/5297baa419578a6661d53b1df62b6d68d548f8dd/EULA.txt)。部分元件有不同授權。 | Sprite frame/tag/slice 及 [CLI](https://aseprite.org/docs/cli/)。可以參考使用者已授權工具，不下載執行或散布程式；不是「目前 Aseprite 是 GPL」。 |
| [LibreSprite](https://github.com/LibreSprite/LibreSprite/releases/tag/v1.3)｜REFERENCE | v1.3，release 2026-10-02；master a5a7ca86279fdeb45dd6aa1c71bdc56d8491abf0（2026-12-25）；GPL-2.0，以原 repo LICENSE/README 核對。 | Aseprite 最後 GPLv2 版的衍生品，提供編輯與匯出；不推論 CLI 或現代 .aseprite 特性完全一致。不再散布程式或內建 scripts。 |
| [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)｜REFERENCE | 1.0 公開聲明，文字授權隨來源。 | 只在個別素材明示 CC0 時查實際原始頁／檔案。不是第三方 IP、商標或人格權保證。 |
| [C2PA Content Credentials Explainer](https://spec.c2pa.org/specifications/specifications/2.2/explainer/Explainer.html)｜REFERENCE | 2.2 固定版，規格站另列較新版；文件依來源條款，本專案無規格內容分發。 | 來源聲明／憑證，不能證明素材權利或真偽。這裡只採應用層 provenance 清冊；不建立驗證服務或依賴。 |
| [OpenAI 圖片生成與編輯](https://developers.openai.com/api/docs/guides/image-generation)｜REFERENCE | 活頁，模型或 API 版須工作時重新核對；文件與服務條款不是輸出素材的公版權利。 | 透明背景、參考圖、產出品質及迭代；服務需權限／可能付費，沒有替專案配置，不傳素材、不記錄憑證。 |

## 引擎、音訊與裝置

| 來源｜分類 | 固定基準／維護及授權 | 價值和限制 |
|---|---|---|
| [Phaser](https://github.com/phaserjs/phaser/tree/v3.90.0)｜REFERENCE | 3.90.0，a9965625f49cf366584f454556b039e06e8adad6，MIT；GitHub latest v4.3.0（2026-12-10）另有 API。 | 查 [AnimationManager](https://phaser.io/oss/docs/api-documentation/3.90.0/class/animations-animationmanager)、[LoaderPlugin](https://phaser.io/oss/docs/api-documentation/3.90.0/class/loader-loaderplugin)、[WebAudioSoundManager](https://phaser.io/oss/docs/api-documentation/3.90.0/class/sound-webaudiosoundmanager)。不可把 4.x 範例默用到 3.x。 |
| [PixiJS 8.24.0](https://github.com/pixijs/pixijs/releases/tag/v8.24.0)｜REFERENCE | v8.24.0，release 2026-12-18；MIT。 | Spritesheet/AnimatedSprite 行為用於 2D 呈現；不是碰撞或遊戲 state engine。 |
| [Three.js](https://github.com/mrdoob/three.js/releases/tag/r188)｜REFERENCE | r188，release 2026-12-21；MIT。 | 查 [GLTFLoader](https://threejs.org/docs/pages/GLTFLoader.html)、[dispose](https://threejs.org/manual/pages/how-to-dispose-of-objects.html)、[色彩](https://threejs.org/manual/pages/color-management.html)。文件活頁；node/renderer/extensions 按專案版本確認。 |
| [Godot 4.5 文件](https://github.com/godotengine/godot-docs/tree/33e08e14c517541fac3d9069e82fb3ee2fc99a10)｜REFERENCE | 4.5 文件 33e08e14c517541fac3d9069e82fb3ee2fc99a10（2026-03-21），引擎 MIT、文件另按 [docs repo](https://github.com/godotengine/godot-docs)；引用不複製。 | [3D 格式](https://docs.godotengine.org/en/4.5/tutorials/assets_pipeline/importing_3d_scenes/available_formats.html)、[AnimationTree](https://docs.godotengine.org/en/4.5/tutorials/animation/animation_tree.html)、[Audio buses](https://docs.godotengine.org/en/4.5/tutorials/audio/audio_buses.html)。Buses 頁標示版本更新滯後。 |
| [Unity 6000.0 Audio Profiler](https://docs.unity.com/en-us/engine/6000.0/manual/audio/profiler)｜REFERENCE | Unity 6 6000.0 線，特定 patch 未核對；編輯器專有，手冊授權獨立。 | 音訊 DSP／streaming 診斷、Sprite Atlas／Animator。需要適用 Editor、授權與目標 build，不隨附程式或文件。 |
| [Unreal 5.9 FBX](https://dev.epicgames.com/documentation/unreal-engine/fbx-content-pipeline)｜REFERENCE | 實際頁面 5.9；Editor 依 Epic 授權、文件不可視為 repo 可再散布素材。 | 官方 FBX 2020.2 匯入語意，另參考 Niagara 可擴展性及手機 renderer。是否被 5.x 專案支援另測，商業引擎未運行。 |
| [W3C Web Audio 1.0](https://www.w3.org/TR/2021/REC-webaudio-20210617/)｜ADOPT | 2021-06-17 Recommendation，W3C 文件條款；[1.1](https://www.w3.org/TR/2026/WD-webaudio-1.1-20260922/) 仍 Working Draft。 | app/Context lifecycle、視窗可見性與音訊 graph 基礎；autoplay／interruption 查裝置，有標準不代表所有宿主同樣。 |
| [Chrome DevTools](https://developer.chrome.com/docs/devtools/performance/reference)／[WebKit](https://webkit.org/web-inspector/timelines-tab/)／[Apple](https://developer.apple.com/documentation/safari-developer-tools/inspecting-ios)｜REFERENCE | 活頁工具參考，授權以官網；Chrome／Safari 或 macOS+iOS 實機為所需環境。 | 記 frame、layout、JS、GPU 與 audio lifecycle。無本機 iPhone 時不把桌面 WebKit 說成 Safari iPhone；原生 Metal [分析文件](https://developer.apple.com/documentation/xcode/analyzing-the-performance-of-your-metal-app/) 看實際 GPU trace。 |
| [RenderDoc](https://github.com/baldurk/renderdoc/releases/tag/v1.47)｜REFERENCE | v1.47，release 2026-10-31；branch 0fbee98867bedfbbbd3d451ffce58f7d9547fc34；MIT。 | Vulkan／D3D／OpenGL 等平台依官方支援，不代替 iOS GPU/profile。要工具及合成進程環境，未執行。 |
| [WCAG 2.2](https://www.w3.org/TR/2024/REC-WCAG22-20241212/)／[Xbox XAG 117](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117)｜ADAPT | W3C 2024-12-12 Recommendation；Xbox 文件活頁，二者不同適用範圍。 | 建立減動態、替代輸入、聲音與操作 QA。Web CSS px 不能直接用到 native pixels，個別測試不是 WCAG 皆通過。 |

## 現成 Agent Skills 評估

| 來源｜分類 | 固定基準／維護及授權 | 觀察與決策 |
|---|---|---|
| [cesartevisual/threejs-skills](https://github.com/cesartevisual/threejs-skills/tree/5cfa51613fe0182dcca3a9369eb87ea51c4918a0)｜REFERENCE | 5cfa51613fe0182dcca3a9369eb87ea51c4918a0（2026-12-23）；MIT。 | 模組式 Three.js 資產/光線/動畫/audio 拆分有參考價值。原專案建議 npx 下載安裝，含驗證腳本；不採外部依賴、hooks 或一鍵全裝。每版本 engine API 仍要核對。 |
| [luan/spriteforge](https://github.com/luan/spriteforge/tree/2666fe1279972f79df9417f0428b2708c57f0c1a)｜REJECT 直接納入 | 2666fe1279972f79df9417f0428b2708c57f0c1a（2026-10-09）；GitHub 未識別頂層授權，查到個別動畫署名說明不等於整包可散布。 | 2.5D／方向貼圖工作流可反思；現成 scripts、樣本和動畫不採。README 要 uv、Blender 5.2+，選用 FFmpeg 或 imagegen；與本庫最小依賴策略不同，未安裝、未執行或上傳。 |
| [agioracle/web-game-development-skills](https://github.com/agioracle/web-game-development-skills/tree/9dd0ca6607308e128f0d3d679a7dc9595e8f5035)｜REFERENCE | 9dd0ca6607308e128f0d3d679a7dc9595e8f5035（2026-05-30）；MIT。 | Browser 架構文件、sprite cleanup 的參考；包含 Python/Pillow 腳本及寬觸發，宣告名字與資料夾不同；本庫原創、分域、不複製或執行。 |
| [majidmanzarpour/threejs-game-skills](https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9)｜REJECT 運行整包 | def2d5b2525bde4cfc1a4f4be33049f7a09c60c9（2026-12-10）；MIT。 | Three.js specialist 流程與 evidence 概念可參考。原包可全域安裝，含生成 API、credentials probe、CLI/網路依賴。不是已核准 provider、不得執行腳本或讀憑證；不依賴其檔案。 |

## 限制與工作記錄

- Phase 1：各項來源以公開官方文件或固定 GitHub commit 檢查；未開啟社群公開樣本遊戲，也未執行任何來源腳本。舊版及主線文件的差別必須依專案鎖定。資產雜湊僅是內容完整性輔助，不證明授權。
- Phase 2/3：依 Dot 合約撰寫 8 個原創、按需載入的 Skills。動捕、IK、shader 混合、LUT／HRTF、音訊生成提供決策與實測關卡，不自製 DCC 或 renderer。
- 技能本身無內建 scripts、assets、付費、MCP 或加密服務，不增加權限。來源 URL 用於查證，不是一鍵下載命令。
- 真實 iOS/Android、硬體 GPU、原生 Unity／Unreal、PlayStation／Xbox、Blender 匯出和第三方音訊服務：**NOT RUN**。Safari Web Inspector／Chrome profiler 等列為計畫，不是實測結果。實際場景 E 若由整合者執行，需分清 runtime PASS 與手機硬體 NOT RUN。
