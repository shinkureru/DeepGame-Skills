# 雷鳴斷界｜最終交付與品質驗收

固定基準：DeepGame Skills v1.1.0（45 Skills，`e49d16259b8b8d61570f8a7a6f3140eb6123020e`）；既有草稿 PR #4、同分支 `demo/combat-animation-lab` 的前一提交 `b4a4de20d6d0975eb52cd2727f12f7ffe85ba4c2`。2026-12-30 23:02 台北正式授權，新增獨立純 2D 範例，不覆寫之前的 2.5D 產物。不合併、不部署。

## 六位代理執行

六位代理均以 GPT-6.2 Sol / Extra High（xhigh）明確設定；調度配置非後端模型實際思考遙測。Dot 整合，Agent06 未參與製作。

| 代理 | 實際成果與驗證 |
|---|---|
| 01 技術整合 | Forge v1.2.1 固定 commit、5 組 skills 安裝 242 檔一致，Codex CLI 發現 DeepGame 45 + Forge 5，無 ID 衝突或載入錯誤；原稿核准、實際 ownership 分格、clip builder、Aseprite atlas，45 源格及 49 位 RGBA／時序／13 事件重播驗證 PASS；兩次建置 62 檔逐位元一致。 |
| 02 美術 | 內建 ImageGen 實際原創白髮劍士、月下廢社舞台、石造訓練靶；原稿透明 alpha／色調目視確認，背景/靶做 WebP 執行版。 |
| 03 動作 | 5 張獨立 3×3 原始 RGBA 畫稿，45 個不同 512² 動作畫格、10 招、49 個播放位置和 13 個事件。不以縮放或旋轉靜態代替肢體；透明切分、共用 pivot、時間/角色一致性目視及數值檢查 PASS。 |
| 04 特效 | 九種分離 Canvas2D 程序特效，藍白雷電、劍氣、震波和空間碎片；實際 Chrome pixel tests PASS。不是自訂 GPU shader 或烘入角色圖的特效。 |
| 05 展示 | React/Vite/TS/PixiJS 8，軟體環境自動 Canvas2D fallback，真實原稿、逐格、10 動作、自動循環、倍速、音效／特效、原始素材與 FPS。7/7 Node tests、tsc、production build、離線 Chrome 實際操作 PASS。163 格 24fps 真實舞台擷取 + 原創音效 MP4。 |
| 06 獨立審查 | 重新建置與比對 index/assets 位元一致；7/7 tests；獨立 45 unique PNG/Forge atlas/時序與成品 MP4；file:// 無網路、實際10招、逐格、2×連段、循環、音效與 VFX 分離 PASS。GO 限本機可操作動畫展示；非完整實戰操控遊戲。 |

## 驗收與限制

- **PASS**：原創美術、五張 RGBA 原稿、分離畫格及特效、十招及播放控制、真正 Forge HD 打包、離線單檔 Chrome 打開，1280/390/320 CSS px 不橫向溢出；Agent05 離線零 HTTP requests/零 JS 錯誤。Agent06 1280/390 實際 file:// 驗證、獨立 2×全十招停止/loop、VFX on 101244 alpha pixels/off 0，角色圖 ultimate_5 同一畫格，證明層分離。
- **60 FPS 目標未達（本測試環境）**：Chrome 159.0.8154.112 軟體 Canvas2D fallback，Agent05 實際角色+VFX+音訊 opt-in、1280×900 約7.9s 測量 312 intervals、mean 39.58 FPS、p50 16.7ms、p95 66.6ms、p99 150ms、max 333.3ms。Agent06 獨立同一離線頁 2×序列 mean 38.42 rAF；初次並行軟體負載探針 18.6 且不完整，不能當硬體效能。物理 GPU、手機、Safari／Firefox、實際 Aseprite GUI 均 NOT RUN。60 FPS 渲染數字與 45 獨立原畫或 24 FPS 影片不是同一件事。
- **美術限制**：手勢、刀鍔、衣擺等在 AI 原畫之間會有小幅差異；少量關鍵張不是每秒 60 張人工繪製原畫。石造靶是單張原創靶；無其他遊戲系統。採能表達動作的正規化素材，未引入低品質替身到交付。
- **NOT RUN**：隔離 CLI 未登入，沒有實際 CLI 生圖；本次繪圖是真實宿主 built-in ImageGen。沒有使用影片生成 API、沒有付費 API 呼叫或購買。Forge 原始 CodeArt/像素／地圖等不屬本次路線，僅驗證安裝。重建是從保留原稿可重複執行的素材加工，不是宣稱 prompt 重抽像素必同。

## 最終校驗

| 交付 | SHA-256 |
|---|---|
| DeepGame-Sprite-Forge-Combat-Offline.html | `6045c64ab2f5423e0294c4ae83fedb66c29f2bbb87101f9c5be46a91f8843943` |
| DeepGame-Sprite-Forge-Combat.mp4 | `cd34793bb1b387f8af6b8c183781690cfc19e0cb2002e5115135ca4811051c73` |
| 真正 Forge Aseprite 3614×3614 PNG（完整素材 ZIP） | `78bf9b95828302ffd7db3c60224a5939fbd61da68274905dff80199152ad4315` |

影片：1280×720 H.264、24fps、163 格、6.791667 秒，AAC stereo 原創短戰鬥音效，不含音樂。根據實際展示程式重播分鏡擷取，非獨立的影片生成模型。真實 PNG 及原稿、處理腳本、manifest、兩次 Forge 重建證據、原創音效來源、圖集和 per-clip lossless WebP 含於完整素材／原始碼 ZIP。使用者只須開啟單檔 HTML（音效按鈕需手勢），GitHub PR 的 runtime 可直接 npm build。

詳見 [獨立審查](../review/INDEPENDENT_REVIEW.zh-TW.md)、[素材 QA](../animation/delivery-qa.json)、[技術整合](../integration/SPRITE_FORGE_INTEGRATION.md)、[VFX](../vfx/VFX_HANDOFF.md)、[本機控制測試](evidence/offline-control-report.json)。全部程序止於本機展示及資料交付；不開通外部服務。
