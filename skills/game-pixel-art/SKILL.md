---
name: game-pixel-art
description: "Create or retouch native-resolution pixel art with controlled clusters, palette ramps, line steps, dithering and readable small silhouettes. Sprite packing, pivots and playback belong to their own workflows."
---

# 像素美術、限色與逐點修稿

確認最小實際顯示格、鏡位、透明背景、每格尺寸、是否限定色盤。單純調整引擎濾波或圖集排列交給 Sprite 流程。插畫縮小後仍需在原生格重畫。

1. 從剪影和負空間起稿。設定最小特徵，例如武器開口、眼睛與臉界線，先用明暗兩色在 1 倍看清。大色塊接通後才補反光和細紋。
2. 根據光源給每個主要材質安排暗、中、亮階，共用陰影可減少雜色。先手動選代表色，再檢查邊緣是否因半透明或插值引入額外顏色。
3. 放大找多出的單點、雙粗邊、斜線階梯突變、貼著外輪廓跑的亮帶和抖色閃爍。每次修一處就縮回原尺寸看。刻意的孤立高光要能說明作用。
4. 連續幀比較同一組色塊的形狀和面積。用整數倍無平滑檢視作基準，再試目標引擎實際縮放。不要靠全域銳化掩蓋抖動。

交付分層母稿、色票表、透明原尺寸圖及整數放大校樣。驗收透明邊、色數、輪廓和移動閃爍；沒有實機時把輸出與裝置檢查分開。

需要範例時才讀[實作與驗收](references/cluster-check.md)。
