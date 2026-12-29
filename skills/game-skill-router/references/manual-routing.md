# 手動路由

1. 從本機可見的名稱與說明，或經授權固定提交的 `catalog/skills-index.json`，核對 triggers、excludes、engines、dependencies。先挑最貼近任務的通用技能。口語需求可轉成明確術語，例如「怪物追玩家」對應 enemy AI。保留否定句和原始限制。
2. 依專案鎖檔選相符的引擎技能，補必要依賴和相關生命週期、資料安全或測試規範。React + Phaser 的敵人 AI 通常只需 game-enemy-ai、game-phaser、game-lifecycle、game-system-testing。若只改後端，不選 React 前端技能。
3. 只讀獲授權的技能。禁止修改的模組保留唯讀，明確禁讀的技能跳過，必要依賴遭禁讀則停止。版本或任務不明先查證，勿載入整庫或自行安裝。
