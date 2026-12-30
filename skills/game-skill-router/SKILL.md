---
name: game-skill-router
description: "Choose the smallest relevant DeepGame game-development skills for an explicit task, engine, version, platform and risk. Use at the start of game development work or when scope changes; do not install or execute external skills automatically."
---

# 技能路由

## 適用範圍
開始遊戲開發任務或修改範圍改變時，依使用者實際授權、現有專案標記與風險選最少技能。若使用者已指定可用技能且範圍單純，直接使用，不必新增路由層。

## 執行步驟
1. 先讀專案交接文件及需求，確認 engine/version、language、genre、platform、phase、scope、已具備工具。辨識 package/lockfile/project marker；不要猜版本。
2. 在完整技能庫根目錄可執行 `python3 scripts/deepgame.py route --request "<需求>" --engine <id> --engine-version <version>`。React 外殼包 Phaser 或 Three.js 時，以遊戲引擎為主，另傳 `--host react --host-version <React版本>`。只有掛載、渲染等外殼工作才需 React 技能。缺少 CLI 時用[手動路由](references/manual-routing.md)。
3. 先看 status、warnings 與 missing。遇到 clarify 就查已授權的專案資料或釐清，不把猜測當成已確認的版本或需求。blocked 時先處理技能、工具或依賴衝突。
4. 只讀已安裝或獲授權固定版本的對應 SKILL.md，再按需查 references。保留原始限制與 restrictions，readOnlySkills 僅供參考。「不改迴圈」可查其規範，「禁止載入」則不可讀，若屬必要依賴就停止。不得擅自下載、安裝或提升權限。
5. 美術按交付物區分，角色母圖、動作、圖集、介面與玩法各有負責者。只驗收時選 game-art-review，保留唯讀限制。已知安裝目錄可用 `--installed` 核對選中技能的檔案，遇到同名異版先停止。
6. 每次只做核准的垂直切片。改動時依影響重選，避免提高發行、外部連線、支付、權限或部署範圍。

## 常見錯誤
混用引擎 API、把平台偏好當成現況、把 route 輸出當成執行授權、以全部載入掩蓋模糊需求、安裝第三方同名技能而未檢視。

## 驗證與完成
記錄引擎與版本的證據、選擇理由、載入清單和確認限制；以最小必要技能完成任務。用測試情境驗證觸發、排除、依賴、版本拒絕、缺失及衝突。缺少真實宿主或 Token 計量時標 NOT RUN / NOT MEASURED。
