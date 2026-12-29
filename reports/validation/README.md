# v1.0 本機驗收總表
固定可重跑的功能 SHA：20647b7cbea2a2da2abf8fe73657792fe360aec1。最終包裝 commit 另列 SHA256SUMS 與交付報告；功能檔案未再修改。詳細原始輸出 [final-test.log](final-test.log)，[各 reviewer 複驗](../audits/README.md)。

| ID / 目標 | 環境、執行方式及證據 | 狀態 | 技能／限制 |
|---|---|---|---|
| S1 36 個技能格式 | Linux Python、quick_validate.py 36/36、嚴格 catalog validate 36/36 | PASS | 不是模型實際原生載入品質 |
| S2 索引可重建 | scripts/build_catalog.py --check byte-identical | PASS | 36 skill metadata |
| A 卡牌 RPG | Node 24.24.0 TS native strip 三測試、真實合成磁碟存取，Python 模型 8/8 中相關卡牌/物品/PCG/quest 及 balance 8 checks | PARTIAL | React/Vite 實際 host/typecheck NOT RUN；規則與存檔 toy PASS |
| B 2D 動作 | Node B1/B2 2/2，synthetic attack dedup/AI tick/camera | PARTIAL | Phaser runtime、真實 sprite animation、音訊與 browser playtest NOT RUN |
| C 3D Web | Node C1 1/1 abstract resource ownership/disposal | PARTIAL | 實際 ThreeJS/R3F/glTF/WebGL/WebGPU/GPU NOT RUN |
| D 原生引擎 | Godot 4.8.stable.official.6b1d9928d Linux headless _enter/_exit scene 10 次，process exit 0 | PARTIAL | 真實 headless host PASS；Editor UI、export/packaged startup、商業 Unity/Unreal 及實機 NOT RUN |
| E 手機效能 | Node E1–E3 3/3，刻意注入重複 context/RAF/listener/render/GPU 計數，對照 cleanup/過期 callback/音訊模式 | PARTIAL | synthetic counter only，iOS/Safari/Android 真實 Web Audio、Frame Time/GPU 與 FPS NOT RUN |
| F 多代理 | local Git: 四個 worktree、四個獨立領域 commit、無衝突 merge、4 交叉審查、固定 one-cycle 修復與四獨立複驗 | PASS（本機） | Private GitHub 來源已匯入（見 reports/GITHUB_IMPORT.md）；PR/merge/tag/release 依實際記錄確認；未做真實模型 token 盲測 |
| G Router | QA 15/15、另 40/40 核心單元與回歸（包括 CJK、版本、衝突、來源/manifest、安裝 dry-run/rollback 等） | PASS | 不是語意模型、不自動執行技能 |
| I 安裝 | 40/40 套件內含安全 installer 實際 tempfile apply/uninstall/changed/unknown/symlink/lock/fault injection；另全 collection Godot+router 4 files verified dry-run 無寫入、apply、idempotence | PASS（Linux） | Windows/macOS 檔案系統、非合作 writer、斷電復原、實際 AI 客戶端 skill discovery NOT RUN |
| CI | pinned actions, no auto-run, manual workflow syntax provided | NOT RUN | GitHub repo 後續已可存取；手動 CI 未觸發 |
| ACTUAL DEVICE/AGENT | 檢查版本與官方文件有紀錄 | NOT RUN | 真實 iPhone、Android、Windows/macOS、GPU、瀏覽器實際宿主（Chromium shim binary missing）、Claude/Copilot/Cursor/Gemini/Codex 原生載入、第三方工具安裝／腳本執行 |
| Token | 同一請求三模式 UTF-8 bytes 實算 | PARTIAL | 參見 token-efficiency.md；真實 Token、模型品質/額度 NOT MEASURED |

**簡要總結**：40/40 Python 核心測試、15/15 QA 路由、8/8 Python 玩法模型、8 個 balance checks、9/9 Node 小型模型、Godot headless 10 次真實 scene 生命週期、36/36 格式驗證。這些是分層計數，不將重疊驗證相加當成品質分數或所有引擎已測。原始審查初版有 P1/P2；一次界定修正後四份獨立複驗 GO。ZIP 重建及抽取後 CLI 再跑見獨立交付 SHA256 報告。
