---
name: game-system-testing
description: "Verify gameplay rules, deterministic seeds, game states, persistence, and multiplayer synchronization with focused unit, simulation, and integration tests. Use to test game mechanics or reproduce gameplay regressions; not for visual or device acceptance."
---

# 遊戲系統測試

## 適用與排除
針對戰鬥、掉落、數值、存檔、狀態機、場景交界或多人同步驗證可觀測的規則。確認畫面、輸入、效能時分別選 game-automated-playtest 或 game-performance-profiling。不新增遊戲機制、不連正式伺服器、不讀真實玩家資料。

## 前置
取得授權範圍、目前提交、引擎版本、既有測試入口及規則。規則不明時記下歧義，不以現況當規格。使用合成資料、隔離暫存、可注入時鐘與亂數。

## 執行
1. 先寫初始 state、輸入、期望輸出及禁止變化。重現基準，留失敗 seed、tick、輸入序列和最小狀態差異。
2. 按風險選層級：純規則單元；技能與狀態交互固定 tick 整合；存檔用編碼→磁碟→新程序讀取；關鍵玩家路徑再跑 E2E。涵蓋正向、負向與邊界，不為覆蓋率重複相同證據。
3. 固定 PRNG 算法、seed、輸入、排序與時鐘；比較可觀測的每 tick 狀態。同版本同輸入才承諾可重播；不同浮點引擎先定義可比較投影或容忍值。
4. 平衡檢查先跑可解特例，再跑多 seed 模擬；記樣本量、單位、容許誤差及門檻。低機率不可依單一 seed 或零觀測判定。
5. 存檔與同步分開測讀寫、舊版遷移、損壞／未知版本、重複訊息、競態；用雙本機端或純模擬加入延遲、重排、斷線重連。核對權威狀態與逾時策略，禁止把網路錯誤當成資料已提交。
6. 修正後先跑最小重現，再跑受影響回歸。保留命令、設定、SHA、環境、證據及限制；另列未驗證裝置／服務。

## 常見錯誤
共享全域 seed；碰正式存檔；用固定 sleep 代替狀態訊號；未說明就改測試基準；以 JSON 鍵順序作為語意；把雙端模擬當真實服務測試。

## 驗證與停止
同一輸入可重播，失敗可定位，回歸真實執行。逐項寫 PASS / FAIL / PARTIAL / NOT RUN / BLOCKED / NOT APPLICABLE；缺少宿主留下可重跑步驟、不宣稱通過。需要樣本時才讀 [測試切面](references/fixtures.md)。
