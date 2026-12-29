# Agent 01｜修正後獨立複驗

固定提交：`20647b7cbea2a2da2abf8fe73657792fe360aec1`；與初次 `4bbb9bf556933322f51c32815e130f3590f5afd4` 的 diff 已檢查。工作樹乾淨。審查於 Linux 唯讀環境以 Python CLI、函式及純記憶體 mock 執行，未修改任何檔案或操作 GitHub。

**GO（本地、經驗證範圍）**：初次 6 項發現均已修復、最小獨立反例 16/16 PASS；未發現本次修正仍殘留的阻擋缺陷。

| 項目 | 結論 | 實測證據 |
| --- | --- | --- |
| A01-01 | PASS | 真實 CLI 比較要求＋已知 selector 衝突＋不存在的安裝目錄＋read-only，exit 2 / blocked / missing selector / 唯讀警語。版本不相容 fallback 同樣通過 finalizer 而阻擋。 |
| A01-02 | PASS | `fix Godot scene` 4.8 選 game-godot；`fix Phaser scene` 3.90.0 選 game-phaser＋lifecycle；只有 Godot 裸名仍 clarify。 |
| A01-03 | PASS | 真實 CLI `Godot遊戲架構` 4.8 exit 0，engine=godot 並選 adapter＋architecture；`修正Godot場景生命週期` 選 adapter＋lifecycle；相同中文 3.5 正確拒絕 adapter，英文 Godotlike 未錯配。 |
| A01-04 | PASS | 真實 CLI R3F lifecycle 9.8.2 為 ok／game-threejs，明示 React／R3F／Three 套件版本各自檢查；vanilla Three.js 9.8.2 仍 clarify。 |
| A01-05 | PASS | 對 `build_plan` 與 `load_manifest` 各用純記憶體異常記錄，未知 ID、已知 ID 但缺 SKILL.md 四例都拒絕，未接觸實際資料夾。 |
| A01-06 | PASS | 純 mock 注入 mkdtemp OSError 在未搬移任何資料前中止；lock.mkdir 和 lock.rmdir 都正好一次。 |

額外獨立重跑：catalog 36 skills PASS；build_catalog --check byte-identical；QA 真實入口 15/15 PASS；Godot engine collection default dry-run 三項，確認原先不存在的目標仍未建立。原開發測試 40/40 由 root 另驗，本次唯讀不重跑其含寫入的 tempfile tests。

**NOT RUN／範圍限制保持**：實際宿主安裝與 agent 自动觸發、商業引擎、實體手機 GPU／音訊、真實 browser playtest、跨平台耐久、非合作 concurrent writer／斷電、GitHub CI/Release、生產部署、模型 Token 和品質對照。R3F 版本路由不等全版本運行相容，Phaser 4 仍保守 clarify。不將模擬或路由結果外推。安裝器僅提供合作式鎖與本地一般故障回滾，manifest 仍是本地所有權記錄而非防惡意同權限使用者的安全憑證。
