---
name: game-engine-selector
description: "Choose or compare game engines and frameworks for a new project or a requested migration using platform, tooling, licensing, and prototype evidence."
---

# 遊戲引擎選型

## 適用與前置
新專案、明確要求換引擎，或已知硬性需求與現有引擎衝突時使用。修單一玩法或效能不自動改技術棧。先取現有版本、主要發行平台、團隊語言、2D／3D／編輯器需求、預算、授權與必需模組。

## 流程
1. 把硬性條件（離線、裝置、商店、授權等）與偏好分開。現有專案先讀鎖定版本；未經授權不安裝、不開帳號、不遷移。
2. 讀 [引擎對照](references/engine-matrix.md) 的相關列，按目標版本核對官方平台、匯出、SDK、授權與外掛。未知硬條件不給滿分。
3. 最多保留兩個合格候選。其他條件可用 0／1／2 評分，先記權重再比較；硬條件 FAIL 不用總分掩蓋。列維護負擔、替換成本及不可逆決策。
4. 對首選做垂直切片：一個畫面、一段代表性操作、一種真實格式素材、一個測試匯出。在目標裝置量啟動、載入和 frame time；缺裝置就分列模擬結果及 NOT RUN。

## 完成與防錯
交付選定版本、淘汰理由、證據、未測風險及回退方案。不得依星數排名，不以 Editor／Web 預覽代替原生匯出，不把引擎源碼授權套給編輯器、商店或素材。硬條件未核對時不能宣稱選型定案。
