---
name: game-material-art
description: "Author game surface textures, hand-painted material studies, seamless texture tiles and PBR maps. Own surface appearance and channel proofs, not shader implementation or engine import."
---

# 材質表現與平鋪貼圖

先確認是手繪固定光影、動態打光 PBR 或混合方案，並核對 UV、比例、目標貼圖格式與引擎通道。表面繪製由這裡負責，模型匯入與 shader 程式分開。

1. 用同一光位畫兩個小樣，分別只改表面粗糙和大形分區。以掠射角測金屬、木頭和布的差異。磨損先落在握持、摩擦和積水處，避免整件平均撒噪點。
2. 大形決定區域，中形說明接合與磨損，細節留到最小可見距離確認。動態打光的 Base Color 不畫死主光反射；固定手繪風另記烘焙範圍。
3. 平鋪圖位移半個週期檢查接縫，再排 3 × 3 找重複地標。法線用掠射光旋轉檢查凹凸，另外檢查 UV 邊與縮小後的溢色。
4. 以通道測試塊確認輸出設定。各材質要附通道、色彩空間、法線方向、UV 集、貼圖解析度與可編輯原稿。沒有目標匯入回讀只算製作完成。

交付平面、曲面、實際物件和遠距預覽。只交一張漂亮的球體截圖無法驗證接縫或通道。

需要範例時才讀[實作與驗收](references/channel-proof.md)。
