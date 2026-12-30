---
name: game-3d-asset-pipeline
description: "Prepare, import, optimize, and verify 3D game assets from Blender or another authoring tool. Use for glTF, GLB, FBX, PBR maps, mesh LOD, rigged model delivery, import correctness, and resource disposal."
---

# 3D 素材匯入與最佳化

## 適用與前置

適用於 Blender 等母檔到遊戲引擎的 glTF／GLB／FBX、材質、LOD、骨架資產及運行時載入清理。不是 Shader／相機或遊戲邏輯技能。核對引擎／renderer、目標位置比例、forward／up、物理單位、LOD／texture budget、工具與素材再散布權。

## 執行流程

1. 保留母檔，先用已知尺寸的校正物件、非對稱標記、同一份材質與單一 clip 跑 export→validate→import→render。記 exporter／importer 版本與 flags；檢查 transform、pivot、normals、tangent、UV、接觸點和邊界盒。避免靠目測「看起來差不多」。
2. 選 runtime 格式按宿主現有管線：支援時用 glTF 2.0／GLB；若專案已採 FBX，確認匯入器所需 exporter 版本及骨架／材質轉換。PBR 對照 base color／emissive（色彩）與 normal／metallic／roughness／occlusion（資料）；同時檢查 alpha mode、雙面與貼圖方向。
3. 以標準 validator 檢查 schema、indices、accessor、extension 需求；合法不等於引擎可讀或畫面正確。每個 extension、decoder、URI、外部貼圖皆查實際平台；只用版本固定、審查通過的工具。編輯流程保持匯出副本，勿覆寫母檔或把私有模型丟給未授權網站。
4. 以實測瓶頸調整：篩掉不使用的 channel／texture，減少 draw call 或改 instancing，必要時 LOD、texture/mesh 壓縮。保存預設與壓縮版本，檢查遠近過渡、視覺誤差、下載、decode、upload 時間與 GPU memory，不能只比較 GLB 檔案大小。
5. 清楚記錄每個 loader、mixer、geometry、material、texture 的 ownership。場景離開要取消或無效化未完成載入，釋放自有 GPU／CPU 資源；共享引用按所有權釋放。用重複載入／卸載量測渲染器統計與 heap。

## 從概念圖到離線轉繪

先以頭、軀幹、四肢與主道具的大形搭建，套固定遊戲相機檢視剪影。對齊腳底、握點及角色朝向，在正面、側面、背面比對遮擋。輪廓確定後再分硬邊、倒角、UV 接縫與相近材質共用區。用格紋檢查拉伸，開關法線貼圖排查接縫。

若只交 2.5D，鎖正交尺度、燈、曝光與地面，轉角色根節點，提燈等局部光隨道具移動。輸出透明 RGBA 與地面投影，交圖集流程。這條路徑免做未請求的即時模型匯入，實際模型預算與 GLB 驗證分開回報。

## 驗證與完成

記錄 schema 結果、所需 extension 核對結果、目標宿主固定場景 readback、圖像比對、縮放／骨架動作、壓縮 A/B 與資源基準。未發生真正 GPU／引擎執行，不標明通過。有特定引擎或加速選項時讀 [相容性與代價](references/import-and-budget.md)。
