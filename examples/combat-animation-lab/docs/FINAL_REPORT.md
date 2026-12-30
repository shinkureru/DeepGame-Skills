# DeepGame Skills — Combat Animation Lab 1.0 │ 製作及驗收報告

## 定位與成果

固定基準 PR #3 / `feat/v1.1.0-game-art` / `e49d16259b8b8d61570f8a7a6f3140eb6123020e`。獨立 `demo/combat-animation-lab`，本次新增實驗範例，不修改既有遊戲與 Skills；未合併 main、未正式部署。

原創劍士「潮璃 Tideglass Ronin」採日系奇幻精緻化 stylized 3D 作為 2.5D 投影素材，19 關節樞紐、103 mesh、65 curve、23 材質，原始 Blender 模型與動畫均可編輯。運用 FK 與解析式 IK，真實物件關節運動、旋轉及局部位移，並獨立分離場景中前進／後跳路徑、劍跡、火花及音效。不使用單張 PNG 的 CSS 變形冒充肢體動畫。

| 代理 | 實際交付及證據 |
|---|---|
| 01 美術 | `art/` 原創 Blender 模型、生成器、四視角設計板、固定造型/材質/相機，Blender 回讀驗證右肘轉動刀尖約 1.174m、左臂不動；角色資產未引用外部模型。 |
| 02 動畫 | 9 段 136 格 320×320 RGBA，24 Hz；125 distinct frames（接縫及刻意留格）、136/136 pixel readback、至少 45px alpha 安全邊界、9 處循環/段間精確像素接縫、7 張代表重渲染一致，19 joints 可編輯動畫 .blend。 |
| 03 補幀與特效 | 43 authored pose nodes、93 evaluated intermediate samples；不用 AI 猜測補幀，直接取樣關節插值。依 Blender 投影刀尖/護手軌跡分層 VFX，開關、確定性 seek，6/6 Node + 真實 Canvas 回讀。 |
| 04 網頁 | React 19.1、Vite 6.3.5、TS 5.8.3、Canvas 2D，場景/原創訓練假人、9 動作、3-hit combo、循環、速度、逐幀、FPS、音效/FX；8/8 timeline + 8 項實際 Chromium QA + production file:// 三擊流程，RWD 390px。正式單檔不暴露 QA hook，不使用外網。 |
| 05 音效 | 10 original non-music WAV、48 kHz mono、無採樣/配樂、可重現合成；三擊 combo frames 32/45/62；真實 Chromium 手勢、解碼、4 voice 上限、停止/靜音/釋放，零 clipping，另含影片混音。 |
| 06 獨立審查 | 見 `review/`，未參與開發，不以他人報告取代實際執行。 |

所有六個調度均指定 GPT-6.2 Sol Extra High (`gpt-6.2-sol`, `xhigh`)，平台允許該設定；無法查驗模型實際後端遙測或是否路由降級，不能靠 Commit 證明模型。

## Router 實戰

基準 CLI `validate` 45/45，99 條相關 Git blobs + 兩個既有示例 fixture 核對固定 tree；原有測試 61/61。每位代理保存實際 CLI JSON/命令、選用技能與製作產物的對照，非僅引用文字。角色、美術指導、3D、動畫、sprite、特效、音效、React、生命週期、效能、QA 等均產出實體資產或真實測試。分工約束避免同一素材重複輸出。Router 的現實缺失：自然語句混合意圖常漏選專門分支；中英 trigger 句型和 3D offline render 與即時 engine adapter 的區分尚需改善；模糊時要求 clarify 有助避免多技能衝突。使用明確窄 scope 再路由而非強制全載、修改規則或自行宣稱模型自動選對。各角色細節見五份 `skills-evidence.md` 和獨立紀錄。

## 影片與獨立效率量測

實際 QA browser 逐格取樣 Canvas 960×540、160 影格（24 格待機前導 + 136 格連擊含尾端待機）；原始模擬 Foley WAV 以實際 timeline 事件疊合，三擊輸出第 56/69/86 格，1 秒前導。FFmpeg H264/AAC 6.666667 秒，0 console page errors，完整解碼成功。此影片為確定性展演，不是即時 FPS 量測；24 Hz 動作素材與 60 Hz 渲染目標明確區分。

開發實測 Chromium 約 55 RAF FPS（P50/P95 16.7/33.3ms）、Canvas mean dispatch 7.64ms；獨立實測約 57.74 FPS 有 FX／55.74 無 FX（P50/P95 16.7/16.8ms）。接近 60 目標但未證明穩定鎖定 60，並非 GPU 計時或實機驗收。

## 交付邊界

這是一套可執行的美術／戰鬥動作實驗，不是完整 RPG 或量產角色系統。角色採硬綁定分段材質幾何與真正 IK，非全身加權皮膚、布料物理或手繪動漫原畫；一、二段擊打盾板邊與上緣，第三段向下接觸假人支柱，命中為展演時序標記，不是物理命中盒驗證。沒有用特效掩蓋動作：可關閉後觀察所有動作。未做正式 GPU/Windows/Safari/Firefox/實體手機/實體喇叭測試，NOT RUN。外觀及流暢度最終由使用者觀看、操作決定。沒有購買資產、雲端部署或擴張至其他遊戲。

## 下載、執行與重建

- 正式獨立 HTML：`Combat-Animation-Lab-1.0.html`，存檔後直接雙擊 Chrome/Edge 開啟（本機、無需 Node 或 Blender）。
- 示範：`Combat-Animation-Lab-1.0-Demo.mp4`；角色設定圖；完整原始素材及 script 的 ZIP。
- `REPRODUCE.md` 逐步重建原始角色、動畫與圖集、音效、前端及影片。第三方原聲明在 `web/THIRD_PARTY_NOTICES.txt` 及正式 HTML。
- 產物 SHA-256 見交付清單；完整 PR/Commit 隨交付回報。獨立審查結果附於 `review/`，本地 synthetic/demo 範圍判定以該報告為準。

## 最終獨立判定：有條件 GO（本機離線 Demo 與影片）

Agent 06 完成獨立 `.blend` 回讀 19 keyed pivots、136 幀護手／刀尖投影最大軸向差 0.004993 px；重新渲染 8 個代表影格 pixel-identical，獨立重建正式、QA HTML 都 byte-identical，混音也 byte-identical，MP4 完整解碼通過。原有 61/61、時間軸 8/8、FX 6/6 獨立重跑全通過。離線實際瀏覽器 UI、三擊計數、特效／音效分離、速度／循環、手機尺寸與 0 外部請求通過。無阻擋展示的問題；60 FPS 持續表現、實機與正式環境仍不視為通過。見 `review/INDEPENDENT-REVIEW.md`。停止開發，等待使用者觀看。
