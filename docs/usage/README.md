# 使用流程
- `python3 scripts/deepgame.py route --request "add Phaser enemy AI" --engine phaser --engine-version 3.90.0`
- `python3 scripts/deepgame.py route --request "fix mobile audio performance" --platform ios`
- `python3 scripts/deepgame.py list --category engines`
- `python3 scripts/deepgame.py measure --request "add Phaser enemy AI" --engine phaser --engine-version 3.90.0`
結果為 JSON。只讀 skills 名稱，然後開啟對應 SKILL.md，在其要求的情況下載入相應 reference。確認工具、權限、版本與目標平台。明確排除或衝突，修正輸入後才繼續。技能不替代測試、工程判斷及外部授權。measure 僅報 UTF-8 bytes，並非 Token 或品質實測。

--language、--genre、--scope 可保留工作上下文（genre/language 不會自動擴張技能集合），--phase test 補測試、mobile platform 只在相關效能／呈現問題補行動最佳化。--unavailable-tool <name> 表示明確必要工具不可用，回傳 blocked；--conflict <skill-id> 表示已知第三方同名衝突，回傳 blocked。CLI 只能比對有限中英觸發詞，不是語意模型或自動專案掃描。

引擎版本只作粗細家族檢查：Phaser 4 與 PixiJS 7 本版不直接導入專屬 API，先核對版本；Godot 4 與 Unity 6 的官方完整字串支援已知形式。R3F 自身 major 8/9 或 Three.js revision 需分辨，React/R3F/Three 實際配對需鎖檔；Three/Bevy minor 不保證 API 相容。比較或待確認的 selector 建議同樣會檢查顯式衝突、技能缺失。對「只打包不部署」等混合詞保守不自動載入發行技能，需人工確認 packaging-only 範圍。
