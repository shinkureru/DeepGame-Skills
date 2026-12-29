---
name: game-quest-system
description: "Design or implement fictional quests, branching dialogue, objectives, world time and events, persistent NPC memory, and replayable narrative state. Not a save engine or localization pipeline."
---

# 任務、分支對話與世界事件

**適用**：多步任務、對話分支、時段和 NPC 記憶、任務獎勵重複、存讀檔後事件錯位。**不適用**：通用存檔框架、完整新敘事語言、翻譯工具鏈、任何對真實人物的記憶蒐集。

## 前置

盤點既有 quest ID、內容作者工作流、對話引擎、存檔版本與紀錄上限。用合成故事。先選遊戲時鐘由回合、固定模擬 tick 或明示離線時段推進，不把牆鐘混用到規則時間。

## 執行步驟

1. 狀態圖標題使用穩定 `questId`、`objectiveId`、`choiceId`，跨檔外鍵／分支有明確失敗規則。前置條件純讀、效果需要獨立命令授權。一次選擇只提交一次狀態轉移，結束／失敗／取消／重新進場有定義。
2. 以「事實、推定、只顯示文本」分層；事實變更由遊戲事件提交，例如任務進度、NPC 關係、曾見線索。分支選項與回饋反映結果；不能跑到未定義下一節或沒有離開方式的對話。
3. 時鐘與事件：存儲邏輯時間和排程 ID；重進場、載入、超時、暫停與離線推進都依固定契約。每事件設定觸發次數、可識別 receipt 與遺漏原因。與資源／物品獎勵流程共用原子性或可重試 outbox，不要把發獎放進文字顯示 callback。
4. NPC 記憶範圍是遊戲事實與短期刺激：保留玩家可觀察的來源、公開範圍、類別、有效期限、上限及同種類併整。用穩定 ID 查詢，不依畫面文字刪改，保留必要的永久任務事實。
5. 若已有 Ink 或 Yarn Spinner，使用其官方 runtime、編譯／存檔契約；引擎 adapter 與版本由專案選定。將命令映射到受控清單，在遊戲端再次驗證參數；不要讓對話文字當 shell、程式或路徑執行。

## 驗證與完成

跑分支可達、重複觸發、失敗退出、唯一獎勵、斷線重進、保存還原、時鐘跳躍、內容 ID 缺失、舊內容與未知命令案例。允許刻意循環的對話須有可退出路徑與非遞迴無上限的防護。驗收證據包括最小事件 trace 和狀態輸出。第三方 runtime 未執行標 NOT RUN；需要橋接或置換風險時讀 [敘事整合](references/narrative.md)。
