# 行為與導航

| 決策 | 優點 | 要測的失敗 |
| --- | --- | --- |
| FSM | 可視化且好追蹤 | 暫停時遞迴轉移、進出忘記清理、狀態數過度成長 |
| BT | reactive 分支可組合 | 嵌套 Running 無法取消、重新進入漏清 index、黑板資料陳舊 |
| Utility | 可解釋偏好和 trade-off | 同分不穩定、評分單位互不相容、近似分數來回切換 |
| GOAP | 以目標尋找多步合法方案 | 可用動作不足、記憶過舊、展開過多、fallback 無限重試 |

例如虛構敵人先巡邏、觀察、等待，感知失效後恢復巡邏。擾動可設視野邊界不斷切入／切出，檢查滯後、冷卻與讀得懂的視覺回饋。Utility 取候選分數在同一有限區間，錄下每個考量與最後 tie-break；不要遮掩選擇原因。一個 NPC 暫停時仍不能接續舊 path request，世代 ID 變更後忽略完整但已失效的結果。

Godot 4.x 讀當前版本的 [NavigationAgent 指南（4.4 範例）](https://docs.godotengine.org/zh-tw/4.4/tutorials/navigation/navigation_using_navigationagents.html)。導航 map 完成同步後才查路；父 actor 依下一點移動，導航代理本身不是移動控制；避免完成後反覆取下一點造成抖動。引擎版不同時只以對應版文件與實測為準。圖上的障礙預算與真實 navmesh 導航結果分開，不用直線穿牆來掩蓋導航錯誤。

原始參考：[Utility Theory（Mark 與 Dill，GDC 2010）](https://www.gdcvault.com/play/1012410/Improving-AI-Decision-Modeling-Through)、[GOAP 於 F.E.A.R.（Orkin，GDC 2006）](https://gdcvault.com/play/1013459/Three-States-and-a-Plan)。該案例僅作虛構行為架構參考，無真實武器、搜索戰術或場域應用。
