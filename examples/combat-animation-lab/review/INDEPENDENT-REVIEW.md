# Combat Animation Lab 1.0｜Agent 06 獨立驗收

**有條件 GO：原創角色／動畫製作驗證、離線瀏覽器 Demo、影片交付。** 未參與 Agent 01–05 的開發或修改成品。無阻擋本機展示的缺陷；不把此次審查當作「各裝置穩定 60 FPS」、最終美術驗收或正式部署許可。

## 固定候選

- 唯讀查核 Private Repository：PR #3 開啟未合併，來源 `feat/v1.1.0-game-art` HEAD `e49d16259b8b8d61570f8a7a6f3140eb6123020e`，目標仍是 `fix/v1.0.1-router`。審查取樣時新分支 `demo/combat-animation-lab` 仍從同一固定 SHA 起跑，`main` 仍是 `c2bd8b8adb79e0ecfc164fcf29a6b646b977db46`。我沒有寫 GitHub、合併或部署；後續 commit／PR 由 Dot 核對。
- 完整雜湊：[`reviewed-hashes.txt`](reviewed-hashes.txt)。生產單檔 HTML `7752a175ff603979bbb5dab797419b3f1928d23a9fc52b65a3572659e621ac7f`，QA 單檔 `cd0522d5c7b3c4287bb935eebc128045328ee1bc734a0247a210111bf7deb785`，角色圖集 `edc2ff1cd81faac1ad5f44f06f7a1da5bbdda949e26891a0c8bdfed0237ca92f`。
- 測試環境：Blender 4.3.2 Workbench、真實 Linux headless Chromium 158.0.8127.0（非實機行動裝置）、離線 `file://` 與 1440×940 / 390×844 CSS viewport，Node 24、Python／Pillow、FFmpeg。

## 實測結果

| 檢查 | 判定與實際證據 |
|---|---|
| 原創角色／一致性 | PASS：檢視原始 `art/model-sheet.png` 的四視角、雙底與剪影，以及實際無特效圖集畫面。墨藍髮、玉綠雙襟、擺動淺圍巾、非對稱甲與同一把刀在動作裡可辨；固定 ortho 相機、光源與材質。檔案沒有 linked library 或檔案型外部貼圖，供應者的程序模型、音效合成來源可重建。是非像素的分段 stylized 3D，肩／膝轉折仍有硬綁接縫，不是高階權重蒙皮／逐張手繪，整體細緻度仍由使用者觀感決定。 |
| 真實骨架式動畫 | PASS：從交付的 `.blend` 重開，19 個有鍵的關節樞紐，136 幀皆重算刀尖及劍柄投影，與成果最大軸向差 0.004993 px。獨立渲染 0/30/45/56/69/86/119/133 八格，與圖集各格解碼後 RGBA 逐像素一致。全圖集重讀 136 格，9 段、24 FPS，125 種不同 RGBA 圖、最窄 45 px 透明邊界，無空白或裁切。段間、回到待機銜接驗證見圖集及兩份 Blender JSON。 |
| 動作觀感與層次 | PASS：無特效仍可辨待機、蓄力、突進、三種刀路、收刀、後跳及回到待機。軀幹、雙臂、雙膝、持刀手與衣擺確實變姿，只有角色在舞台上的位移是 Canvas 路徑；沒有以單張 PNG 的 CSS 變形做人偶動作。補幀來自原始姿勢、解析式 IK 與姿勢取樣，不是 AI optical-flow 補影。突進、回位有風格化地面滑移，未承諾精確足鎖或物理步態。 |
| 實際接觸與特效 | PASS（展示事件）：136 格連擊的 0-based 32/45/62 格命中計數 1/2/3。對照 [有／無 FX 的實際 Canvas 裁圖](contact-visual.png)：首刀觸外邊、二刀觸上半身、第三刀低斬到假人木支柱，而非三次正中靶心。火花按照投影刀尖定位，關 FX 不改幀、刀路或計數；目標反應是排定的展示事件，不是物理碰撞／可玩戰鬥判定。 |
| 產品功能 | PASS：離線生產 HTML 確實啟動，附 `?lab=qa` 也無 QA Hook，0 外部網路／0 page errors。驗證九單段、完整連擊、逐幀／滑桿／歸零、速度、暫停、循環、Space/方向鍵、計數、音效／FX 開關。2× 與 1× 在第 10–80 格約 1.46 s／2.94 s。390×844 無橫向溢出，控制項可達。 |
| 效能 | **部分達標**：獨立 3.5 s 實際播放測量，FX 開 ~57.74 RAF FPS、FX 關 ~55.74 RAF FPS；兩段間隔 p50/p95 皆 16.7/16.8 ms。短視窗與背景排程可波動，不能把這組數字解讀成 FX 提升效能或保證持續 60 FPS。動畫取樣固定 24 FPS，與畫面更新率分開。 |
| 原創音效與影片 | PASS：真實使用者點擊才解鎖，兩段播放實記 19 次 buffer start，關音效後無新增；播控、尋幀不假裝播放聲音。10 個程序 Foley；獨立重建 1 秒前導靜音的音軌，與影片來源 WAV 逐位元相同。160 格／24 FPS、960×540、H.264/AAC、6.667 s，完整解碼無錯。音效時間與 32/45/62 命中對齊，含一秒前導後為 2.333/2.875/3.583 s。未驗證真實揚聲器聽感。 |
| 可重建與授權邊界 | PASS：以來源隔離副本、共用已安裝工具版本，獨立 Vite 重建 prod／QA 單檔，兩者完全 byte-identical。固定版 61/61、時間軸 8/8、FX 6/6。已附 React／React DOM／scheduler 等 notices（單檔也內嵌），沒有改既有遊戲或技能、沒有發行或部署。 |
| 未覆蓋 | NOT RUN：真實 iPhone／Android 或獨立硬體 GPU、Safari／Firefox、聲音裝置延遲、長時間 60 FPS 或變更新場景壓力測試、正式網站。未單獨重裝所有 npm 依賴，亦未運行所有 136 格的第二次 Blender 渲染；全數圖集 readback與 8 格重繪分開報告。 |

## Router 與 Skills 實用性

在固定的 1.1.0 Router 上實際執行：`validate` 45 個 PASS；[寬詞請求](router-review.json) 取得 animation/combat/rendering-feedback/lifecycle/system-testing，未命中美術審查或獨立稽核。[精準美術請求](router-art-focused.json) 取得 `game-art-review` 並強制唯讀；[精準稽核與效能請求](router-audit-focused.json) 取得 `game-independent-audit`、`game-performance-profiling`、`game-lifecycle`、`game-system-testing`，全部列為 read-only。無互斥指示衝突；缺的是長中文句的 review/performance 意圖分流，不是人工盲選每個技能。

- 美術審查：照原尺寸、固定鏡頭、雙底、無 FX 剪影檢查；針對三次接觸另做同一幀 FX 開／關實際裁圖。
- 動畫／戰鬥回饋：核對 Blender 真實鍵、來源圖、網頁 marker 時間、命中與音畫分層，不以位移速度冒充動作。
- 生命週期／效能／稽核：檔案系統離線啟動、停播／循環／切片／靜音、重建比較、測 RAF 分位數並明示 GPU 與硬體未測。
- 可改善：增加「獨立驗收」「逐幀審查」「實測 FPS／掉幀」等繁中觸發與短句反例；優先確定唯讀範圍，再分派美術、流程及效能。這是下一輪建議，這次不更動 Router 或技能。

## 重跑入口

在 Lab 根目錄：`cd web && npm run portable` 建生產檔；`npm run build:qa && LAB_DIST_DIR=dist-qa node scripts/portable.mjs` 建 QA；需要 Node、Playwright、Chromium 時各用外部工具路徑（不用把工具與 secrets 打包）。從 `review/` 執行：

```sh
CHROMIUM_EXECUTABLE=/path/to/chromium PLAYWRIGHT_MODULE=/path/to/playwright node check-browser.mjs
blender -b ../anim/character-animated.blend -t 2 --python-exit-code 1 -P verify-blender.py
python check-rerender.py
python ../fx/inspect_atlas.py ../web/assets/character/manifest.json
```

其餘原始證據：`independent-browser.json`、`blender-rig.json`、`blender-rerender.json`、`atlas-reread.json`、`audio-rebuild.json`、`video-check.json`、`rebuild.log`、測試 logs。停止於已授權的本機範圍。
