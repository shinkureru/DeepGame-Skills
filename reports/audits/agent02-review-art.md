# Agent 02 交叉審查：Agent 03 Art / Animation / Audio & Presentation

- 審查者：Agent 02（設定 GPT-6.2 Sol / xhigh）。未審查自己的 Agent 02 玩法技能作獨立信用。
- 固定整合基準：`4bbb9bf556933322f51c32815e130f3590f5afd4`；Agent 03 交付 commit：`37d4c88ced9cd4822ab7561e67c3d1da0a2659d4`。依 Git tree/diff 閱讀該 18 路徑，從整合版本執行只讀路由、驗證 CLI；不改任何檔案、不安裝、不執行第三方程式、不操作 GitHub。
- 審查日：2026-12-29 台灣；Linux Dot Cloud Python 3.12.16、Node v24.24.0。模型欄位為調度參數，非後端降級遙測。

## 問題與修正建議

| ID / Severity | 發現、證據、位置 | 最小修正 |
|---|---|---|
| ART-01 / P2 / FAIL | `catalog/fragments/art.json:6-13,25-33,45-54,108-118` 缺少幾個使用者明列工作流的正常精確詞。指令 `python3 -B scripts/deepgame.py route --request "<phrase>" --engine phaser --engine-version 3.90.0`，分別以 `AI image generation`、`AI animation generation`、`AI audio generation`、`background music`、`sprite animation`、`Create AI-generated sprites and game music` 執行皆回 `clarify`、空 skills。不是模型語意測試：CLI 已明確不保證任意自然語言，但這些量產流程直接在需求中，且對預期已知引擎過度失漏。AI 生成任務無法直接引導到 asset provenance。 | 為 asset-pipeline 增加有界「AI image generation / AI animation generation / AI audio generation / AI-generated sprites」等；animation 增「AI animation generation / sprite animation」；sprite 增「sprite animation / AI-generated sprites」；audio 增「AI audio generation / background music / game music」。針對繁中加入「AI 動畫生成／AI 音訊生成」等範圍相符 alias。重建 index，至少增加單一／合成請求路由測試，確保 AI 素材帶出 provenance + 必要領域，不帶發行或錯誤引擎。無須放寬到泛用詞或全技能載入。 |
| ART-02 / P2 / PARTIAL（整合驗證，不歸責 Agent03） | Agent03 的 `skills/game-mobile-optimization/SKILL.md:14-18`、`references/repro-matrix.md:5-18` 明確 A0-A3/R1/R2/L1 一次變更與 raw trace，完整指引無問題。整合 `examples/mobile-lifecycle/audio-ownership.test.mjs:3-11` 只在已正確的模型中增加然後減少 RAF/listener/render 計數，聲音 context 只重用；雖 1/1 PASS，沒有任何刻意漏掛、重建、未取消、晚到 callback、額外 render、GPU 資源成長或 baseline/修正後對照；`tests/scenarios/qa-route-fixtures.json` E 檢查敘述說要注入 synthetic counter leak 與收斂。不能把這個測試視為全部情境 E 確實重現/隔離問題。 | 用原創標準庫小型合成模型（不另做遊戲），建立刻意錯誤 baseline 及修正模型，分別捕捉 duplicate Context、留存 RAF/listener/late callback、過量 render、GPU ownership counter；測無音訊、啟用但不播、靜音 graph、播放的明確模擬分組，證明 counter／識別輸出能區別已知注入原因。註明 synthetic counter 數／假設成本不是 FPS／音訊驅動／GPU trace。真實宿主 profiler 不存在就 NOT RUN，導出結果標明 PARTIAL。 |
| ART-03 / P3 / 建議 | `skills/game-animation-pipeline/SKILL.md:18` 說離場停播放及 RAF/Ticker，且有 shared clip ownership 防線，但沒有明指可能是 app 共用 Ticker。代理若停整個引擎／共享排程，其他角色或場景會被影響。 | 只取消本角色／scene 直接擁有的 RAF；shared ticker 僅移除本 owner callback，最後 owner 才停整個 scheduler。加上提前取消與晚到結果無效化檢查。 |

未發現 P0/P1、非必要大架構、外部安裝、無權素材包或背景網路要求；不得把尚未做的宿主實驗視為通過。以上三項均可在固定範圍一次修正。

## 逐面向獨立檢查

| 範圍 | 狀態 | 證據 |
|---|---|---|
| 技能結構及按需載入 | PASS | 18 個新增 path 全為 .md/.json、8 個 entry points、8 個相對 references；git show + script 查名與 frontmatter、引用存在，22-26 行、最大 2782 bytes、無錯誤，低於 200 行/12KiB 契約。未附 .sh 或二進位。 |
| 素材權利、AI 生成與音樂 | PASS（靜態） | asset SKILL 10-22 行與 provenance 8-24 行分開知識產權、工具條款、可選工具權限、不可覆寫母檔、素材原創/有權、無權不散布、C2PA 不證明權利、AI 生成到匯入分媒體追溯。不要求特定供應商、重建受保護音樂、安裝或外傳。實際生成／授權採買 NOT RUN。 |
| 2D Sprite／3D GPU | PASS（靜態與合成測試） | sprite metadata pivot/duration/trim/方向/圖集 ownership；3D schema 不等同引擎，目標 loader extension/decoder/URI 檢查，解碼/上傳/顯存及 A/B、共享 GPU 釋放區分，GLB 檔案大小不當顯存。實際 2D／3D GPU 渲染 NOT RUN。 |
| 動畫 | PASS／P3 建議（靜態） | 狀態圖和 cancel windows、單一位移 owner、simulation tick 與 animation marker 去重／掉幀／replay、退場 resource contract 通過。實際骨架／場景與動作匯出 NOT RUN。 |
| 音訊與行動診斷 | PASS（工作流）；Scenario E PARTIAL | 共享 AudioContext、user gesture resume、reject/no retry loop，scene resources teardown，mute != graph stop、背景中斷；A0–A3、R1/R2、L1 各固定變因、warmup、p95/p99/計數/thermal、真機/模擬分界清楚。現有 synthetic E1 只涵蓋正常模式，見 ART-02。 |
| 控制與可及性 | PASS（靜態） | UI 邏輯尺寸與 DPR 分離、focus/取消/回主畫面、單指/鍵盤替代拖曳、reduced motion、同資訊多通道、WCAG 的 24px AA/44px AAA 有例外，不宣稱平台認證。真人／可及性設備測試 NOT RUN。 |
| 來源追溯 | PASS（抽樣查核，非全部 upstream 安全審計） | 独立查 Github API glTF SHA `748284ce8a88a147e7369ac404963d561a80b44f`、threejs-skills SHA `5cfa51613fe0182dcca3a9369eb87ea51c4918a0`、spriteforge SHA `2666fe1279972f79df9417f0428b2708c57f0c1a` 日期與報告一致；Aseprite 固定 SHA EULA 存在。另實開 Unity 6000.0 [Audio Profiler](https://docs.unity.com/en-us/engine/6000.0/manual/audio/profiler)、[Sprite Atlas](https://docs.unity.com/en-us/engine/6000.0/manual/unity2d/sprite/atlas)、[Godot 4.5 Audio buses](https://docs.godotengine.org/en/4.5/tutorials/audio/audio_buses.html)、[Phaser 3.90 WebAudioSoundManager](https://phaser.io/oss/docs/api-documentation/3.90.0/class/sound-webaudiosoundmanager)、[W3C Web Audio REC](https://www.w3.org/TR/2021/REC-webaudio-20210617/)、[C2PA Explainer 2.2](https://spec.c2pa.org/specifications/specifications/2.2/explainer/Explainer.html)、XAG 105/117，皆可讀。其他源未全面重新查證；報告沒有把靜態驗證當成實機。 |
| 路由 | PARTIAL／ART-01 | Curated 15 cases PASS；明確場景 E、實際更自然語句表現良好，特定 AI 生成術語漏匹配。 |

## 實際執行證據

`python3 -B scripts/deepgame.py validate`: PASS / 36 skills / presentation 8。  
`python3 -B tests/scenarios/qa_routes.py`: 全 15/15 route PASS；工具輸出自稱 no gameplay or host execution。  
`node --test examples/mobile-lifecycle/audio-ownership.test.mjs`: 1/1 PASS，caption 明確 not physical audio。  
`node --test examples/threejs-3d/ownership.test.mjs`: 1/1 PASS，caption 明確 not WebGL or Three.js。  

額外路由輸入及實際輸出：

- `React 手機效能 音訊開啟後 FPS下降 記憶體洩漏 --engine-version 19.2.0 --platform ios`：ok，performance-profiling、mobile-optimization、audio-system、react-typescript、lifecycle。
- `iPhone 13 Pro 上 Safari 開啟背景音樂之後，畫面就卡頓，不要再重複建立 AudioContext --engine react --engine-version 19.2.0 --platform ios`：ok，audio-system、performance-profiling、react-typescript、mobile-optimization、lifecycle。這是實際使用者歷史相似問題的合成 input，無正式資料。
- `Fix animation event and skeletal animation leaking objects when switching scenes --engine godot --engine-version 4.5.0`：ok，animation-pipeline、godot、lifecycle。
- `Fix touch controls and game hud under notch on iPhone --engine phaser --engine-version 3.90.0 --platform ios`：ok，ui-ux、lifecycle、phaser。
- ART-01 六項短語均 clarify、空 skills。

## 審查總結

原始 Agent 03 的 8 個技能具可執行流程、責任範圍、合法素材與效果生命週期邊界；**條件 GO**：完成 ART-01 與整合 ART-02 修正並重跑，ART-03 建議同輪釐清。未修前不得聲稱上述路由或 E 故障注入已通過。沒有架構或安全阻擋級缺陷。**NOT RUN**：真實 iPhone/Android、Safari Web Audio、React/Phaser 宿主音效、WebGL/GPU profiler、AnimationTree/Unity/Unreal 動畫、Blender/FBX、實際素材生成及真人可及性驗收；不由合成測試推定實機相容，也不觸發新增開發範圍。
