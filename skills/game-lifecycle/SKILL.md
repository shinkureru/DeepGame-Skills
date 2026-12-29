---
name: game-lifecycle
description: "Fix or design game loops, fixed and variable timestep, scene lifecycle, pause and resume, and resource ownership and cleanup."
---

# 時間步進與生命週期

## 適用與前置
用於卡頓、重開後雙重更新、切場景殘留、背景回來瞬移或音訊疊加。先找 scheduler、場景掛載點、時間單位和裝置基準；只換素材不重寫迴圈。

## 流程
1. 由引擎或宿主擁有唯一迴圈，避免第二個 RAF／Ticker 更新同一狀態。權威模擬、視覺插值與 UI 分開；定義哪一層會暫停。
2. 物理用引擎固定 tick；自有迴圈以單調時間累計並設定補跑上限（例如先測每幀 5 步），量測後調整並記錄捨棄時間。連線權威模擬不可默默丟 tick；需要重新同步時取狀態快照。渲染可插值但不改權威。
3. 定義進入、暫停、恢復及退出。區分玩家暫停與背景暫停，恢復時重設時間基準、解除黏鍵且不替玩家取消手動暫停。
4. 登錄 scheduler、timer、listeners、網路、GPU、音訊與 Worker 所有權。退出先標記版本過期、取消工作、解除訂閱，再釋放自有資源；共享資源只由所有者釋放。失效載入結果不得掛回新場景。

## 驗收與停止
同初值和輸入跑兩種 render cadence，比對相同邏輯 tick 結果。進出 10 次，至少包含一次延遲載入及背景恢復；active callback 數回基準、重複 dispose 安全、無殘留 write。記 frame-time p95 和峰值，不以平均 FPS 代替。測不到的引擎／實機標 NOT RUN。
