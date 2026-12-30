# DeepGame Skills — Combat Animation Lab 1.0

**潮璃 / Tideglass Ronin**：一個原創非像素、日系奇幻的 2.5D 戰鬥動畫實驗。真正可編輯的 Blender 角色、19 個關節樞紐、姿勢關鍵幀與解析式 IK；以固定正交相機渲染透明影格，React + Vite + TypeScript 顯示與操作。角色、效果、音效分層；不是將單張 PNG 旋轉/縮放冒充動畫。

## 試玩

- 交付包內的 `Combat-Animation-Lab-1.0.html` 為離線單檔版（如環境阻擋檔案播放，使用下述本機伺服器）；從瀏覽器開啟，點「完整連擊」。音效要經瀏覽器使用者手勢解鎖。
- 原始碼：在 `web/` 內使用 Node 版本依 `package.json`、`npm ci`、`npm run dev`，開啟終端顯示的 `127.0.0.1` 網址。`npm run portable` 重建單檔；`npm run build` 建置，`npm run preview` 檢查產物。沒有遠端服務呼叫或自動部署。
- 可切換單一動作、循環、速度、暫停、逐幀、FPS、音效、特效。關閉特效可看見原始角色肢體運動。

## 原始素材及可重建流程

`art/`：角色模型、角色設定圖、生成器、關節契約及檢核；`anim/`：動作實作、關鍵幀與動畫檔、渲染及圖集工具；`web/assets/character/`：透明圖集及 metadata；`fx/`：VFX 與獨立取樣 QA；`audio/`：原創 Foley 音效合成、音訊混合與驗證；`web/`：按鍵、Canvas、狀態機與測試；`docs/`：固定基準、實際 Skills 運用、報告及影片重建工具。

- Blender 4.3.2，固定相機，24fps 動畫取樣；關節、軀幹、刀刃與布料真實運動。瀏覽器的世界座標移動僅呈現突進/退後，不代替肢體動作。
- 角色是硬綁定的分段 3D stylized 模型，不是全身加權蒙皮、高階布料模擬或手繪逐張動漫原畫。其可重建的造型與肢體運動是本次 Labs 的實證；藝術接受度仍由使用者實際觀看決定。
- 原創資產由本次腳本生成；React、Vite、TypeScript 各自保有 upstream 授權。沒有引入既有遊戲或商用素材。既有 Skills 不改動。

詳細命令與限制見各代理 Evidence、最終驗收報告。
