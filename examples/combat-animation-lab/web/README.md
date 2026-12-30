# Combat Animation Lab · 展示程式

## 直接操作（離線）

開啟交付物 `Combat-Animation-Lab-1.0.html`。這是單檔版，內容包含圖集、十個打擊／動作音效與程式，不需要 Node、CDN、登入、本機伺服器或網路。若從聊天下載，請先存到本機，再以 Chrome 或 Edge 開啟。打擊音效預設關閉，開啟需要一次點擊授權 Web Audio。

- 按「完整三段連擊」播放蓄力、突進、三段斬、收招、後跳、回歸與待機。
- 點任一動作切換到該片段，按「播放」開始。時間軸和上一／下一幀可無聲檢視真實取樣姿勢。
- 速度 0.25–2×，可循環。切換特效不會改變姿勢、順序、進度或命中幀。
- 當焦點不在操作元件上時，Space 播放／暫停、左右鍵逐幀、Home 回第一幀。
- FPS 是瀏覽器實際 RAF 窗口量測，角色素材獨立為 Blender 24 fps；低於 60 時不是角色取樣率改變。

## 從原始碼重建

環境：Node 24（已驗證 24.24.0）與 npm。使用鎖檔的依賴，安裝需要一次 npm registry。若圖集尚未生成，先用整合專案的 Blender 製作流程生成 `assets/character/manifest.json` 和 atlas；音效置於 `assets/audio`。本層不重建 Blender 專案或音效。

```bash
npm ci
npm test
npm run portable
```

單檔輸出為 `dist/Combat-Animation-Lab-1.0.html`。一般目錄版是 `dist/index.html`，須與旁邊的 `assets/` 一起交由本機 HTTP 提供。只開發時可用 `npm run dev`，預設綁定 127.0.0.1。

React 19.1.0 是語意控制外殼；Vite 6.3.5 與 TypeScript 5.8.3 建置。Canvas 2D 取樣 Blender 已渲染的肢體姿勢，只有場景中的角色位移是平面座標曲線。畫面不是以 CSS 拉伸、旋轉靜態人像。刀光獨立根據匯出的劍柄／劍尖投影繪製，音效和擊中點共用片段幀號。

### 測試入口（不放入交付版）

```bash
npm run build:qa
LAB_DIST_DIR=dist-qa node scripts/portable.mjs
# 安裝 Playwright 或指定既有 PLAYWRIGHT_MODULE、CHROMIUM_EXECUTABLE
LAB_URL="file://$PWD/dist-qa/Combat-Animation-Lab-1.0.html?lab=qa" node tests/browser.mjs
node tests/portable.mjs
```

`?lab=qa` 在開發或 QA 建置開啟唯讀素材與確定性檢視接口：`window.lab.seek('combo', 32)`、`window.lab.seek('hit1',6)`（0 起算）、`window.lab.manifest()`、`window.lab.snapshot()`。正式單檔不開這組 API。實際使用者操作可看 `data-testid` 控制項和 `#combat-stage`。60 Hz 目標不代表已通過所有實機、瀏覽器或觸控裝置。
