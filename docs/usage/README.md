# DeepGame Skills 1.1.0 使用指南

[美術用法與衝突處理](art-1.1.md) · [八方向素材](../../examples/fog-harbor/README.md)

## ChatGPT 或 Dot 經 GitHub 讀取

在有權讀取私有庫的會話中，把下段放進任務說明或單一遊戲專案的 `AGENTS.md`。以下固定在本次美術版的功能提交。這種方式不需安裝，也不會啟用全域外掛或自動同步。

```text
遊戲開發需要參考 DeepGame Skills 時，只讀 shinkureru/DeepGame-Skills
固定提交 f2325abcd815bdfddabe6a96de4445172fd8a1e2。
先核對遊戲專案的引擎、鎖檔與任務限制，再依 catalog/skills-index.json 選最少的相關技能和必要依賴。
按需讀取同一提交的 skills/<id>/SKILL.md 與必要 references，回報選用理由。
禁止修改的模組僅可參考，禁止讀取的技能不得載入。遇到必要依賴衝突先停止。
無法讀取固定版本就說明缺口，不自行改用 main、安裝、改權限或部署。
```

沒有 CLI 時可依[手動路由](../../skills/game-skill-router/references/manual-routing.md)處理。可以將「怪物追玩家」對應到 enemy AI，仍要保留原話裡的限制。只說「有點卡」時，先確認裝置和重現方式。

## 本機 CLI

在完整技能庫的根目錄執行，使用 Python 3.10 以上。前兩句都應選到 `game-audio-system`、`game-performance-profiling`、`game-mobile-optimization`、`game-lifecycle`。

```sh
python3 scripts/deepgame.py route --request "我的 iPhone 一開音樂就很卡，關掉就超順。"
python3 scripts/deepgame.py route --request "fix mobile audio performance" --platform ios
python3 scripts/deepgame.py route --request "我要讓怪物追玩家，離太遠回到出生點，不要改遊戲迴圈" --engine phaser --engine-version 3.90.0 --host react --host-version 19.2.0
python3 scripts/deepgame.py route --request "React + Three.js 3D 模型、資源釋放" --engine threejs --engine-version r188
python3 scripts/deepgame.py list --category engines
python3 scripts/deepgame.py measure --request "Phaser enemy AI" --engine phaser --engine-version 3.90.0
```

- `ok` 表示已選出技能。檢查 `warnings`、`missing`、原始要求與 `restrictions`。第三例的 `readOnlySkills` 包含 `game-lifecycle`，只能參考迴圈規範。路由結果不授予寫入或部署權。
- `clarify` 表示需求或版本待確認。`blocked` 表示必要依賴禁讀、工具缺少或技能衝突。兩者退出碼都是 2。需要時用 `--installed`、`--unavailable-tool` 或 `--conflict` 指出實際條件。
- React 外殼與 Phaser 或 Three.js 可分別指定版本。掛載、卸載或渲染工作才需 React 技能。版本只核對大致範圍，Phaser 4、PixiJS 7 需另驗，R3F、Three.js、React 請分別核對鎖檔。
- `--scope read-only` 將整份清單標為唯讀。`--phase test` 可補測試規範。`--language` 和 `--genre` 僅記錄背景。`measure` 計算 UTF-8 位元組，無法估算實際扣抵額度。

## 本機 Codex 專案

以下預覽 Phaser 敵人 AI 所需的四個技能及 Router。先把目標換成獲授權的遊戲專案絕對路徑，勿含 `..`。

```sh
python3 scripts/deepgame.py install --skill game-skill-router --skill game-enemy-ai --engine-collection phaser --target /path/to/my-game/.agents/skills --version 1.1.0 --dry-run
```

確認清單後，依[安裝與移除](../installation/README.md)改用 `--apply`。只裝 Router 時不含 CLI。升級舊專案請使用完整 1.1.0 原始碼，指定原有的技能與目標，先預覽再更新。有本機修改就先保留並核對，勿強制覆蓋。
