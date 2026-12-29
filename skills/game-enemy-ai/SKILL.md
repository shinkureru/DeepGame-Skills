---
name: game-enemy-ai
description: "Build or debug fictional NPC behavior, enemy AI, perception, behavior trees, utility scores, GOAP, pathfinding, navigation, and readable encounter pacing. Not real-world surveillance or offensive automation."
---

# NPC 行為、感知與尋路

**適用**：NPC 卡住、狀態來回跳、反應或導航不符合玩法，或要選 FSM／BT／Utility／GOAP。**不適用**：真實監視、規避或 offensive automation；關卡路線設計、裝置感測器、真實攻擊行為在本技能範圍外。

## 前置

確認引擎已具備的導航、動畫與決策元件，NPC 的可感知資料和更新節奏、最大活躍數、路徑更新與每幀預算。合成測試只用虛構角色與地圖。

## 執行步驟

1. 將感知、短期記憶、決策、路徑查詢與移動分開。集中的可觀察黑板／snapshot 保存帶來源的刺激、時間及有效期限；沒有合法資訊不能直接讀玩家隱藏座標。讓玩家讀得懂 NPC 反應的原因。
2. 先選最小模型：少數狀態用 FSM，階層且可中斷用 BT，競爭偏好可調權重用 Utility，多步目標/前置和效果重新規劃才用 GOAP。Utility 分數有有限域、平手順序、冷卻／遲滯；BT 明定 Running/Success/Failure 與中斷清理；GOAP 限展開數、執行時間與動作數。
3. 導航與碰撞責任分離。等權圖用 BFS，非負權重可用 Dijkstra；A* 只在 heuristic 與 movement cost 相容時用。無路、同點、障礙變化、目標消失與地圖尚未 ready 必有有界處理。局部避讓不是全域可達證明，避免每幀重算。
4. 時間分批：感知與選策可各有間隔，移動依引擎 tick。為無路或目標失效指定退讓、等待、重新規劃或閒置。可見 cue、反應餘裕、失敗重試成本由設計目標決定，不追求 NPC 無所不知。
5. 記錄決策原因、輸入摘要、狀態轉移、target/waypoint ID、重算次數、每次估算耗時。停用或卸載必取消待處理的查路／完成事件；晚到結果需以生命週期世代拒絕。

## 驗證與完成

提供小圖 fixture（有路、無路、移動目標、導航初次同步、重入）、可重放初始刺激、同分時固定決策、失效記憶、不穩定刺激不連續切換，以及暫停與卸載後不再更新。真實 navmesh、裝置效能、多人延遲沒跑的分別 NOT RUN。需具體 API 或決策選型例時讀 [行為與導航](references/decision-navigation.md)。
