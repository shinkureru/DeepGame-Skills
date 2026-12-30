---
name: game-sprite-pipeline
description: "Build and validate 2D sprites, directional sprite sheets, trimmed texture atlases, and 2.5D sprite exports. Use for frame metadata, pivot alignment, animation tags, atlas import, and visual checks."
---

# Sprite 與 Texture Atlas 管線

## 適用與前置

適用於像素／插畫 Sprite、等距或俯視多方向、橫向卷軸、2.5D 離線轉繪及 atlas 匯入；不含即時骨架混合、光照或碰撞演算法。查目標 loader 版本；固定命名、方向、native resolution、腳點／握點、frame duration 時間單位、濾波方式與 GPU 紋理尺寸預算。

## 執行流程

1. 選既有工具（Aseprite、LibreSprite、引擎 Sprite Editor 或包裝器）。先輸出兩個姿勢與兩個方向，固定來源畫布、色盤、陰影及腳點。2.5D 離線輸出固定相機、倍率、正交／透視、燈與地面；需連續互動視角則評估 3D，不盲目增加角度貼圖。
2. 定義 frame metadata：assetId、clip、direction、frameId、sourceSize、atlas rectangle、trim offset、pivot、duration、rotated。只有 loader 支援才啟用 trim／rotate；不支援時用定格或受測轉換。
3. 以素材的場景生命週期、畫面共現及取樣設定分組。測 padding／邊緣擴張與濾波下的 bleed。像素畫先比較 nearest、整數縮放與 camera pixel snap，但不把這套規則套到平滑插畫。
4. 匯入檢查：唯一名稱、矩形界內、行列切片、原始／修剪尺寸相容、duration > 0、方向與標籤完整。循環用腳點十字疊圖檢查抖動；鏡射時處理非對稱配件，不假定所有圖都能翻轉。
5. 跑代表場景每方向至少 idle／move，切換、跳幀、縮放、跨場景、退場；測載入和 texture memory。發現過大圖集再拆包，不以只提高紋理限額掩蓋問題。

## 多方向對位例

固定俯角，依 S、SW、W、NW、N、NE、E、SE 渲染，一列一姿勢。使用同一地面原點，勿依可見矩形重新置中。若原圖腳點為 (96, 160.237)，裁掉左 44、上 27，裁後位置為 (52, 133.237)，允許點在可見內容外。另存原始矩形、偏移和量化規則。

從成品 PNG 回讀切出每格，比較像素、透明外圍和兩姿勢的辨識特徵。方向背向相機時提燈可被身體遮住，核對左右要看角色自身。對應不同姿勢卻完全相同的圖片列為待查，有意重複曝光需保留。

## 驗證與完成

留下 metadata 檢查、雙背景透明邊、低倍率與放大倍數畫面、方向切換和腳點證據。圖集可追溯到母檔，loader 可依 metadata 重播；離線與實際引擎分開報告。採版本專用 loader 時讀 [格式與匯入](references/import-matrix.md)。
