---
name: game-skill-router
description: "Choose the smallest relevant DeepGame game-development skills for an explicit task, engine, version, platform and risk. Use at the start of game development work or when scope changes; do not install or execute external skills automatically."
---

# 技能路由

## 適用範圍
開始遊戲開發任務或修改範圍改變時，依使用者實際授權、現有專案標記與風險選最少技能。若使用者已指定可用技能且範圍單純，直接使用，不必新增路由層。

## 執行步驟
1. 先讀專案交接文件及需求，確認 engine/version、language、genre、platform、phase、scope、已具備工具。辨識 package/lockfile/project marker；不要猜版本。
2. 若已取得整份 DeepGame Skills 專案，從 catalog/skills-index.json 只讀 metadata，執行 `python3 scripts/deepgame.py route --request "<需求>" --engine <id> --engine-version <version>`。單獨安裝本技能時，若 CLI 不在可用工作區，依 [手動路由](references/manual-routing.md) 選技能。勿自動抓取任何遠端資料。
3. `clarify` 表示引擎／版本／範圍不明或缺乏精確觸發；向使用者釐清或從已授權專案辨認，不將所有技能載入。 `blocked` 代表依賴、工具／技能衝突等不可安全執行。
4. 按順序只載入結果中已安裝技能的 SKILL.md；依該文件再選必要 reference。若未安裝，只提出明確的安裝需求，不能偷偷安裝、提升權限或下載。專案現有規範與使用者授權優先。
5. 每次只做核准的垂直切片。改動時依影響重選，避免提高發行、外部連線、支付、權限或部署範圍。

## 常見錯誤
混用引擎 API、把平台偏好當成現況、把 route 輸出當成執行授權、以全部載入掩蓋模糊需求、安裝第三方同名技能而未檢視。

## 驗證與完成
記錄引擎與版本的證據、選擇理由、載入清單和確認限制；以最小必要技能完成任務。用測試情境驗證觸發、排除、依賴、版本拒絕、缺失及衝突。缺少真實宿主或 Token 計量時標 NOT RUN / NOT MEASURED。
