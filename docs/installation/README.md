# 安裝與移除（Python 3.10+，標準函式庫，無網路）
1. 取用固定版本的完整原始碼，核對 VERSION。若使用正式發行 ZIP，先核對 SHA256 再解壓至新資料夾。執行 `python3 scripts/deepgame.py validate` 和 `python3 scripts/deepgame.py list`。
2. 依實際代理的官方文件選擇專案技能目錄（相容性表見 ../integration/compatibility.md）。不要在原始 ZIP 或家目錄直接運作安裝。先 dry-run：
   `python3 scripts/deepgame.py install --skill game-skill-router --version 1.1.0 --target /path/to/project/.agents/skills --dry-run`
3. 確認清單及目的地後，以同命令改為 `--apply`。亦可使用 `--engine-collection godot`、`--workflow qa`，可多次指定 --skill；依賴會一起預檢。Windows PowerShell 可用 `py -3 scripts/deepgame.py ...`，真實 Windows 尚待驗證。
4. 再次同版本 dry-run 會顯示 unchanged；新版以明確版本套件與 hash 檢查 update。未被本工具安裝、被修改、符號連結、未知版本、鎖定中的目錄拒絕，不自動合併。
5. 移除 `python3 scripts/deepgame.py uninstall --skill game-skill-router --target /path/to/project/.agents/skills --dry-run`，檢查後才 --apply。僅移除本工具 manifest 登記且所有文件仍原樣的技能；其他不動。
6. 不會直接重啟代理、不更改全域設定、不自動裝外部工具。多檔操作有一般故障回滾與鎖，但不是斷電交易；若 lock 殘留請保留備份、先查明程序與變更狀態，不直接刪檔。

**安全限制**：目標必須是已授權、專用、暫停同步與其他 writer 的 skills 目錄。協作鎖不能阻擋不合作的程序或惡意同帳號操作；manifest/hash 是本機所有權記錄與內容變更檢查，並非身分或授權憑證。被竄改的 manifest、系統強制終止、重命名競態與斷電不提供強交易保證。無法驗證、已退役 ID、缺 SKILL.md、內容變更及非一般檔案均 fail closed；保留備份供人工判斷，不強制覆寫。
