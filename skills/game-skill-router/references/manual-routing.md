# 手動路由

1. 從本機可見的名稱與說明，或經授權固定提交的 `catalog/skills-index.json`，核對 triggers、excludes、engines、dependencies。先挑最貼近任務的通用技能。口語需求可轉成明確術語，例如「怪物追玩家」對應 enemy AI。保留否定句和原始限制。
2. 依專案鎖檔選相符的引擎技能，補必要依賴和相關生命週期、資料安全或測試規範。React + Phaser 的敵人 AI 通常只需 game-enemy-ai、game-phaser、game-lifecycle、game-system-testing。若只改後端，不選 React 前端技能。
3. 只讀獲授權的技能。禁止修改的模組保留唯讀，明確禁讀的技能跳過，必要依賴遭禁讀則停止。版本或任務不明先查證，勿載入整庫或自行安裝。

## 美術分工

| 要交付的結果 | 主要技能 | 需要另外確認的工作 |
|---|---|---|
| 全案畫風、尺度和視覺層級 | game-art-direction | 已有核准規範便沿用 |
| 角色、敵人造型、表情和換裝 | game-character-art | 追擊邏輯歸 game-enemy-ai |
| 場景、遠景、地形拼接 | game-environment-art | 關卡路線與地圖生成各自處理 |
| 裝備、技能圖示與道具造型 | game-item-art | 背包行為歸 game-inventory |
| 卡牌插畫 | game-card-art | 卡框歸 game-ui-ux，傷害歸 game-combat-system |
| 像素畫、限色與逐點修稿 | game-pixel-art | 裁邊與圖集歸 game-sprite-pipeline |
| 手繪材質、無縫貼圖和 PBR 通道 | game-material-art | 模型交付歸 game-3d-asset-pipeline |
| 宣傳主視覺與商店封面 | game-key-art | 不含發布或帳號操作 |
| 比對母圖、驗收畫風 | game-art-review | 只讀，有修圖要求時才另選對應作者 |

兩種成果各選一個主責。像素風是繪製方法，可與角色合作，同一張母圖只由一方寫入。動作時間交 game-animation-pipeline，打擊特效交 game-rendering-feedback，授權及 AI 輔助交接才讀 game-asset-pipeline。確認是否真的需要引擎匯入。若名稱重複或來源不明，核對專案、個人及宿主所列範圍，不混用兩份規則。
