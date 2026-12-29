# 使用流程
- `python3 scripts/deepgame.py route --request "add Phaser enemy AI" --engine phaser --engine-version 3.90.0`
- `python3 scripts/deepgame.py route --request "fix mobile audio performance" --platform ios`
- `python3 scripts/deepgame.py list --category engines`
- `python3 scripts/deepgame.py measure --request "add Phaser enemy AI" --engine phaser --engine-version 3.90.0`
結果為 JSON。只讀 skills 名稱，然後開啟對應 SKILL.md，在其要求的情況下載入相應 reference。確認工具、權限、版本與目標平台。明確排除或衝突，修正輸入後才繼續。技能不替代測試、工程判斷及外部授權。measure 僅報 UTF-8 bytes，並非 Token 或品質實測。
