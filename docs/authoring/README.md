# 作者規範
每個 `skills/<id>/SKILL.md` 僅有 name、description 的 YAML 前置資料；name ASCII 小寫 kebab-case、1–64 字元且資料夾同名。description 觸發描述 1–1024 字元，雙引號 JSON 字串 (YAML 相容)。本專案上限 200 lines／12 KiB。核心工作流應簡短、可測、有明確不適用情況；繁體中文主要說明，英文識別。按需引用同資料夾下 references/ 檔案；腳本只有可重複、可測時加入，絕不自動執行。來源分類與授權記於 research；不直接引入未授權內容。
更新 catalog/fragments 中自己領域的 metadata，建立索引與測試，獨立審查並記錄實際測試；不因工具存在而宣稱實測通過。
