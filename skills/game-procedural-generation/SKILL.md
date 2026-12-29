---
name: game-procedural-generation
description: "Generate replayable fictional dungeons, terrain, levels, loot or runs with seeded procedural generation, invariants, and bounded fallback. Not hand-authored level design or cryptography."
---

# 程序生成與可重播種子

**適用**：地城、地形、戰利品、事件表及每局差異；生成無路、重覆或無法重播。**不適用**：手工節奏評估、機密安全／密碼學 RNG、遊戲射倖金流。

## 前置

寫出生成 schema、引擎版本、地圖大小、必要內容、拒絕成本與失敗策略。固定 `generatorVersion`、`contentVersion`、`rootSeed`，跨語言／引擎需要決定精確算法、範圍與排序；不要以預設 `random` 當跨版本保存契約。

## 執行步驟

1. 分層規劃拓樸 → 鍵鎖／節奏 → 場景／資源實例 → 生成後驗證。地形、事件、掉落可用獨立具名隨機流，使修飾變動不改整張功能圖；避免日曆時間、執行緒順序和無序集合影響同種子結果。
2. 選最小合理方法：可保證入口到出口的構造性主路線，外加條件限制的支岔；若是拼圖／鍵鎖用可達狀態空間；若用搜尋式生成明定評分、運算上限、返回最佳合法解或原創保底樣本。不要無上限換 seed。
3. 建立明確 invariants：開始／終止唯一、可通行、必經能力在使用前取得、內容預算、產物 ID 唯一、沒有重疊、跳躍／導航力學限制。靜態圖驗證與真實引擎驗證分開；可消耗鑰匙需要將存量納入狀態。
4. 先測固定錯誤種子、極端尺寸與空候選池，再按預先決定的種子範圍批量跑。報成功率、重試分位數、生成耗時、fallback 次數、代表樣本、沒有通過的 seed 和版本。
5. 重播保存規格要求的是結果，除了 seed 外還需版本與輸入／規則指紋，必要時儲存完整內容快照。跨版本無法精確重建時，顯示不相容或選擇舊版載入，不以新內容覆蓋原局。

## 驗證與完成

可行：相同版本、seed、輸入得到相同有序描述；可達與預算檢查通過；故障時有有界重試及可用回退。不以截圖美觀或各 seed 都能生成當作關卡好玩；如 profile 或平台跑不動，記錄實際限制。需要可達狀態、樣本統計或第三方工具取捨時才讀 [PCG 驗證](references/generation.md)。
