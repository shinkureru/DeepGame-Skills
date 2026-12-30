---
name: game-ui-ux
description: "Design and test in-game HUDs, menus, settings, UI motion, responsive layouts, touch interaction, keyboard and controller focus, and accessible multimodal cues."
---

# 遊戲 UI／UX、HUD 與可及性

## 適用與前置

適用 HUD、選單、設定、手把焦點、手機觸控與畫面轉場。先盤點最重要的玩家操作、閱讀時機、locale、輸入裝置、直橫螢幕與 safe area。不要改遊戲數值，也不用重做所有 UI。優先現有引擎 UI／網頁語意元件。

## 執行流程

1. 先列「要看到什麼、做什麼、哪裡回來」。區分 gameplay action、UI navigation 與焦點，不讓點鈕按下去同時觸發遊戲動作。Web 在框架允許時用真正 DOM controls／標籤；canvas 玩法可用等價語意或可操作的額外介面，不把視覺文字硬當可取得資訊。
2. 建資訊階層：同層排版一致、可掃描、字體／圖示與鍵位說明配輸入裝置變動，色彩不是唯一狀態。HUD 按最弱視覺條件測對比；作提示、字幕及重要聲音替代。關鍵輸入有 remap 或相等操作。
3. 對鍵盤、手把、滑鼠、觸控分別測 focus、返回、服從系統切頁、action mapping 和取消。預設不要求精準多指手勢、無替代拖曳、無鍵盤 trap；可點元素有大小、間距、回饋與明確 label。拖曳應有 tap/keyboard 等替代並不影響頁面 scroll。
4. 以 logical size 佈局；game world pixel、viewport CSS px、DPR 分開。測 safe area、系統文字放大、長中文／英文字、橫豎切換及小畫面。畫面縮放造成觸點偏移時先校正座標轉換，不用加大碰撞補丁。
5. 轉場保留焦點與操作能力，偏好減少動態時關閉不必要 shake／zoom／flashes；不以動態提示取代明確狀態。驗收包括取消、後退、非同步錯誤／讀取、暫停與回到遊戲。清理 overlay listeners 與 resize observer。

## 卡框與圖示落版

把無字插圖、裁切遮罩、九宮格框、費用角標、可翻譯文字和交互狀態分開。固定角落，測四邊延展、中心重複和最小寬度。角標若遮到插畫焦點，先確認框與遮罩的既定規格，再交單一負責者調整。

排一張最長標題、兩位費用、三行描述，放到手牌扇形的兩端和詳情頁。測暗底、亮底、選取、禁用、拖曳預覽與鍵盤焦點。交可延展邊距、圖層次序、字區與點擊區，保留原有費用和傷害值。

## 驗證與完成

以核心操作測可達與可逆：鍵盤／手把出入選單、單指完成或替代流程、真正遮罩／彈窗 focus、畫面比例與語系、關閉特效仍理解畫面。記錄輸入裝置、環境、截圖／trace、未測可及性類別；通過幾個檢查不代表完整 WCAG 或平台認證。較詳細的檢查用 [可及性與 QA](references/ui-checklist.md)。
