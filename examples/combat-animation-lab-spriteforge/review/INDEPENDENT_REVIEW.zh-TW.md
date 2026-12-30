# Agent 06｜雷鳴斷界獨立美術與技術品質審查

範圍：凍結的 React／Vite／TypeScript／PixiJS 展示、同版離線 HTML、實際透明角色素材、原版 Forge 打包結果及最終 MP4。審查者未參與開發，未修改展示程式或素材，未合併或部署。

| 驗收 | 結果 | 獨立證據 |
|---|---|---|
| 純 2D 原創角色、分格動作 | **PASS（Demo）** | 逐一比對原始白髮太刀角色設計、五張原稿與 45 格聯絡表。蓄力屈膝、突進伸腿、揮刀抬臂、跳躍收腿／落地、後跳及受傷有明確不同肢體與剪影，不是移動或旋轉同一張 PNG。成品持續保持白髮、肩披、深藍長袍與青色腰繩。 |
| 原稿及播放圖集往返 | **PASS** | 5 張 1254×1254 RGBA 原稿均有原生透明通道。45 張經正規化的 512×512 RGBA 逐格解碼均不同、無外緣裁切；四邊最小空白量依序 60／54／51／71px。接地幀底部與共用 pivot [256,437] 相差 0–3px（空中格另有姿勢抬升）。10 個動作、49 個播放位置、13 個事件；Forge Aseprite 圖集每格像素、毫秒時序、循環旗標和事件重播驗證均通過。瀏覽器實際交付的原始幀也和正規化來源檔完全相同。 |
| 獨立建置及回歸 | **PASS** | TypeScript 檢查、7/7 Node 測試；獨立 Vite 建到暫存目錄，index／assets 與交付檔無差異。719 kB 主 JS 產生 Vite 體積提示，不是 build 失敗。 |
| Skills 及 Forge 角色 | **PASS（限定）** | 核對隔離 Codex CLI 原始 skills/list 可見 45 DeepGame＋5 Forge，沒有重複 ID；核對 Router 階段紀錄及 pinned Forge 的實際透明格位、播放合約與打包。角色原稿由宿主 ImageGen 生成，Forge 是素材管線而不是生圖模型。 |
| 實際展示影片 | **PASS** | 獨立 ffprobe：1280×720 H.264、24 fps、163 影格、容器 6.79 秒、AAC 44.1 kHz 雙聲道。FFmpeg 解碼接觸表看到起勢、突進、連擊、跳斬、後退、必殺與回待機；音訊非靜音，峰值 -7.6 dBFS。未以 24 fps 影片反證即時渲染達 60 FPS。 |

## 真實瀏覽器重跑

| 驗收 | 結果 | 實際結果 |
|---|---|---|
| 使用者入口／RWD | **PASS** | 實際 Chromium 159 離線開啟交付 `Combat-Lab-Offline.html`，無網路、無 JavaScript 例外。1280px 桌面及 390px 模擬觸控視窗皆無水平溢出，實際切換招式及原始格。HTTP 版 PixiJS／WebGL 也成功載入與逐格檢視。 |
| 完整連段及操作 | **PASS** | 離線版點擊十大招式，皆可逐格往返且回到同一素材；原始 PNG 於瀏覽器解碼為 512×512。UI 2× 實播觀察到全部 10 種動作並回到待機；循環開啟時實際回到起點繼續播放、停用後停於 6769.99ms。音效可開／關（實體音響聽感未測）。 |
| 獨立特效圖層 | **PASS** | 必殺技 5120ms，同一張 `ultimate_5.png` 在關閉前後完全不換圖，特效畫布非透明像素由 101,244 降至 0。 |
| 60 FPS 目標 | **未達（本次軟體樣本）／硬體 NOT RUN** | 1280px 真實 Chromium、Canvas2D fallback、關閉 GPU、2× 播放，146 個 requestAnimationFrame 樣本平均 38.42 FPS；這是第二次且實播完整的抽樣。第一次 1280px HTTP 版以 SwiftShader，在其他負載並行時固定取約 4.5 秒，只有 84 個樣本、平均 18.60 FPS，記錄到 9/10 招式即達探針時限，**不是完整連段效能成績**；後續離線驗證實際跑完全部 10 招。兩次都只是共享主機的 rAF 更新率，不是實體 GPU／手機的渲染效能證明。 |

## 品質限制

- 部分高速接點的手部／刀鍔、刀身輪廓與衣擺細節有小幅漂移；低幀率停格在逐幀或慢速檢視更明顯。沒有看到破壞角色辨識、動作順序或造成正常展示裁切的問題。達到可試玩的美術原型，不宣稱逐幀一致性達正式商業動畫或有人工補出每個中間格。
- 光刃、雷電、碎片、撕裂線為獨立 Canvas 2D 特效層，非獨立自訂 GPU Shader；角色畫格未烘入這些戰鬥特效。原始角色格、影片與 UI 證據不能等同於完整遊戲的操控／連招戰鬥系統。
- **NOT RUN**：實體行動裝置、Safari／Firefox、真實 GPU 或 60 FPS 硬體承諾、Aseprite GUI 匯入、未登入的 Codex CLI 生圖、外部影片生成模型。僅由本機封裝流程運作，非正式網站部署。

## 結論

**GO：本機可操作的 2D 動作展示與素材／影片交付。** 未見需阻擋本機交付的缺陷。**不承諾實體裝置固定 60 FPS**，也不把交付當成完整可操控戰鬥遊戲。未驗證項目不標 PASS。

實際執行 DeepGame Router，唯讀路由回傳 `game-independent-audit` 與 `game-pixijs`，再依任務補用美術、操作與效能技能。以 `game-art-review` 看原始圖、實際尺寸、接觸表及動作剪影；以 `game-independent-audit` 獨立重建及驗收；以 `game-automated-playtest` 重跑使用者交付入口及操作；以 `game-performance-profiling` 留下單獨樣本及限制。Forge 與 DeepGame 的逐幀／素材檢查重疊，本審查採用 DeepGame 審查與 Forge 輸出契約，不重複產生素材或變更路由。

證據見 `evidence/`：`independent-art-audit.json`、`forge-roundtrip-replay.json`、`independent-build.txt`、`independent-types-tests.txt`、`offline-direct.json`（完成版）、`fx-pixel-review.json`、`browser-review.json`（首輪時限內的探索性資料，不代表產品失敗）、`film-ffprobe.json`、`film-contact.jpg` 及 `film-audio-level.txt`。
