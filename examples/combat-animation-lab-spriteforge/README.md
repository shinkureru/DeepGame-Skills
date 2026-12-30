# 雷鳴斷界｜DeepGame × Agent Sprite Forge

**Silver Tempest** 是純 2D 橫向戰鬥動畫實驗，非 2.5D、非像素風。原創白髮太刀劍士，於月下「雨祭斷壇」迎戰石造訓練靶。

## 試玩

- 交付包的 `Combat-Lab-Offline.html` 是可離線直接開啟的單檔版；若瀏覽器限制本地讀取，使用下面的本機啟動方式。音效需由使用者手勢解鎖。
- 由本目錄進入 `web/`：Node 24（已驗證版本 24.24.0，套件引擎需求見鎖定檔），`npm ci`、`npm run dev`，開啟終端顯示之本機網址；`npm run build`／`npm run offline` 重建輸出（含單檔版）。無外部服務或自動部署。
- 可播放完整戰鬥、循環、十個單獨動作、時間軸和前後逐格、速度、音效／特效、實測渲染 FPS、原始格檢視及減少閃光/運鏡。純 2D 角色以獨立 RGBA 畫格播放；場景座標只做水平移動，跳躍已包含在個別畫格中。
- 硬體 WebGL 優先 PixiJS 8，明確軟體 WebGL 或不可用則以 Canvas2D 播放同樣真實素材。渲染 FPS 與素材格取樣不同，不保證特定實體裝置固定 60 FPS。

![角色設定預覽](art/character-reference.webp)

![45 格動作預覽](animation/contact-sheet.webp)

## 真正使用 Sprite Forge 與 DeepGame
- DeepGame v1.1.0 45 個 Skills；Agent Sprite Forge v1.2.1 固定 upstream。實際隔離安裝、CLI 發現、Router、核准主圖、ownership 切片、45 格／10 clips／49 位播放圖集、13 個事件、Aseprite 匯出及兩次可重現建置。沒有另造技能或新素材網站。
- 原畫及五張 3×3 來源工作圖均為此專案的 built-in ImageGen 參考條件生成，45 個獨立肢體、布料及刀位姿勢；不是人工逐像素修整或 AI 影片、也未使用同張靜態圖旋轉/縮放冒充肢體動畫。維持原創設計，但 AI 逐格仍有次要手勢/服裝細節差異。訓練石像是單張靶，未宣稱它有獨立逐幀動畫。
- VFX：獨立原創 Canvas2D 藍白雷電、連擊、破空碎片九種效果，沒有新增 GPU custom shader。音效：獨立原創短合成 Foley／WebAudio，無音樂或第三方錄音。

## 原稿、匯出與重建

GitHub 範例保留完整可運行的程式及實際逐格 PNG、場景/靶 WebP、manifest、重建腳本、品質紀錄。為避免大量重複大型二進位，完整原始來源 PNG、五張原始圖集、Forge 原始核准主圖、Aseprite 大圖集、逐動作 WebP 及演示影片另保存在使用者交付素材包；不是以預覽圖取代最終使用的畫格。依 [技術整合](integration/SPRITE_FORGE_INTEGRATION.md) 鎖定上游工具，從完整素材包可在無需重新生成圖片或付費 API 的情況下重建切片、時間及引擎匯出。從 GitHub Runtime PNG 也能用 `integration/tools/forge-rebuild.py` 與 `web/public/assets/actor/forge-input.json` 重建匯出圖集。

- [美術設計與來源](art/ART_DIRECTION.md)
- [逐幀素材及驗收](animation/PROVENANCE.md)
- [獨立特效文件](vfx/VFX_HANDOFF.md)
- [實際 Skills 及程式](web/skills-evidence.md)
- [固定工作契約](docs/CONTRACT.md)
- [最終品質審查](docs/FINAL_DELIVERY.md)（含實際 PASS／FAIL／NOT RUN）

原有 2.5D Combat Animation Lab 保留在同分支另一個範例；本例不修改既有遊戲、Skills 程式或正式 main。上游 Forge 軟體採 MIT：[授權](integration/evidence/Agent-Sprite-Forge-LICENSE.txt)；不得將此視為上游 HUNDRED BONES 藝術授權。本例未複製其遊戲或美術。Runtime 依賴授權見 `web/THIRD_PARTY_NOTICES.txt`；新圖像和音效僅為本次原創素材製作，不聲稱排他權或授與第三方商用素材授權。
