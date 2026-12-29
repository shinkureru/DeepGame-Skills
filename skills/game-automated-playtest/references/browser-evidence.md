# 瀏覽器與畫面證據

- 供應版本與 cache 已具備時沿用既有 runner。測試只連核准的 loopback 或 staging。禁止自動下載 browser 或鎖外依賴；缺少時標 NOT RUN。
- Playwright 的 [視覺比較](https://playwright.dev/docs/test-snapshots) 與 [瀏覽器層級](https://playwright.dev/docs/browsers) 明示固定 baseline 環境。WebKit build 不等於 Safari 發行版，瀏覽器 emulation 不等於實體 iPhone。
- Screenshot diff 僅用於可見回歸：固定相機、viewport/DPR、背景、seed 與影格，取得 baseline 的同一幀；別截會改動的時鐘或玩家資料。差異附圖與一條可純文字重現的步驟。
- 遊戲測試狀態訊號須受測試版本／fixture 控制；不要在正式版本暴露任意操作入口。Canvas/WebGL 記一個畫面採樣點與可存取的狀態信號，另驗證點擊、暫停、重進與卸載。
