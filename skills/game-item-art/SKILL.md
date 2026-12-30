---
name: game-item-art
description: "Design game props, weapon silhouettes, equipment, loot icons and ability icon families at inventory scale. Use for drawings and icon variants, not inventory behavior, button interactions or weapon stats."
---

# 道具、武器與圖示家族

確認物件功能、持握方式、世界視角、背包和快捷列的最小格子與角標。畫面形狀歸本技能，裝備數值、堆疊、拖放與圖示按鈕的互動另處理。

1. 為每件物件列使用痕跡、結構、主要材質和獨特缺口。把輪廓縮成實心黑形，同類道具靠共通形狀表家族，差異用頭部、柄或瓶塞表現。
2. 建立一列基準圖，鎖光向、透視、邊界、描邊、地面陰影和高光面積。用視覺重量對齊，細長鑰匙可比實心盾牌多占一些外框。
3. 拆世界圖、持握圖與 UI 小圖。小圖重畫輪廓，移除縮小會消失的紋路。留出數量、冷卻和稀有度角標，勿把文字或互動狀態烘進物件。
4. 並排放在亮暗格底，覆蓋數量與鎖定效果，再做灰階和去色辨識。若稀有度只剩色相差，加切角、刻痕或形狀。不能只用外框顏色區分完全不同道具。

交付物件與圖示 ID 對照、母圖、實際格子預覽、透明版本和識別失敗清單。需圖集時另交腳點／握點規格。

需要範例時才讀[實作與驗收](references/icon-set.md)。
