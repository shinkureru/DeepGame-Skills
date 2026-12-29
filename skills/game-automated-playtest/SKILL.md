---
name: game-automated-playtest
description: "Exercise game input, scenes, canvas and WebGL startup, and visual regression in a real test browser or engine harness. Use for repeatable player-path verification, screenshots, and trace evidence; not for balancing or physical-device certification."
---

# 自動化遊玩與畫面回歸

## 適用與排除
驗證可操作的玩家路徑：啟動→輸入→畫面反饋→下一狀態→退出→重進。不是數值平衡或硬體效能認證。單元測試請用 game-system-testing，追查 FPS 請用 game-performance-profiling。

## 前置
確認引擎、瀏覽器版本、測試入口、遊戲初始條件、目標視窗及可合成的測試資料。使用專案已有的 runner 和本機獨立入口。不安裝未知套件、不測正式付費／登入，不把測試後門打包。

## 執行
1. 在可重播的 seed、地圖、角色和設定下，定義一段 15–60 秒核心路徑。測試入口提供可觀測的 ready state；先等待地圖、texture、字型等必需資源，不用固定 sleep 掩蓋載入競態。
2. 以真實輸入 API 驅動鍵盤、滑鼠／觸控、可操作選單；同時驗證邏輯狀態、畫面非空和錯誤紀錄。Canvas/WebGL 不可僅靠 HTML 容器存在判定畫面正常；像素證據不能取代規則斷言。
3. 需要截圖回歸時釘住瀏覽器／OS、viewport、DPR、字型、渲染器、動畫 tick 與色彩。限制畫面範圍，先校驗穩定性；敏感資訊不得入快照。核對合理的像素容忍值，不能用寬鬆門檻壓掉真異常。
4. 涵蓋最小反例：取消／重試、切換場景、重複開閉、焦點失去再回來、資源載入失敗。輸入與 teardown 必須可觀測；記錄未處理例外、資源請求、trace、預期與實際畫面。
5. 逐案標來源和層級：實際 Playwright Chromium / Firefox / WebKit（固定版本）、引擎 runner、純狀態模擬、硬體試玩。WebKit 不是已驗證 Safari 實機；軟體渲染、手機 emulation 或測試 double 不能證明 GPU、觸控與 iOS app 生命週期。

## 常見錯誤
把 screenshot pass 當玩法 pass；交錯截圖時間；異機直接比圖；把角色碰撞的 flaky 原因遮在 retry 裡；用弱化的快照容忍值洗掉真差異；將開發 helper 或 playground 一併出貨。

## 驗證與停止
固定提交可重跑至少一次核心玩家路徑，輸入和結果有證據，失敗有 trace＋最小重現。未有 logger／runner 或硬體時分列 NOT RUN，不新增非必要框架。要做截圖或 Canvas/WebGL 時才讀 [瀏覽器與畫面檢查](references/browser-evidence.md)。
