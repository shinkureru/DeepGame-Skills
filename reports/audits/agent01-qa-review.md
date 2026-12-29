# Agent 01｜Agent 04 + 核心路由／安裝器獨立審查

固定候選：`4bbb9bf556933322f51c32815e130f3590f5afd4`；被審查 Agent04 分支：`0f831c7af4c5db3436809b779db433a60524a5b7`。Linux x86_64、Python 3、Node 24.24.0，唯讀環境。審查者不是 QA Skills 或 root CLI 的作者；不對 Agent01 自有 Skills 給獨立評分。

## 判定：初次 NO-GO（bounded 修復後複驗）

| 編號 | 嚴重 | 狀態 | 位置 | 實際／期望 |
|---|---|---|---|---|
| A01-01 | P1 | FAIL | `scripts/deepgame.py:192-202,229-251` | Selector 提前 return 跳過使用者顯式衝突、安裝缺失、scope 檢查；已知衝突的技能會被回傳成 ok。 |
| A01-02 | P2 | FAIL | `scripts/deepgame.py:206-225` | 只有引擎專屬的明確觸發會被跳過，因 engine rows 不參與 trigger matching；正常單一引擎工作被不必要地要求澄清。 |
| A01-03 | P2 | FAIL | `scripts/deepgame.py:131-136,168-174,200-203` | ASCII 詞使用 Unicode `\\w` 邊界；繁中常見的「Godot遊戲架構」中已知引擎被忽略，明示版本未被檢查。 |
| A01-04 | P2 | FAIL | `scripts/deepgame.py:14,22,176-184,200-203` | R3F 別名直接變 Three.js，R3F 自己版本 9.8.2 被 0.x policy 拒絕；需明確區分版本語意。不應盲猜相容。 |
| A01-05 | P1 | FAIL | `scripts/deepgame.py:280-291,306-330` | 異常 manifest 中的未知 ID 及任意普通資料夾可被當工具所有；無 SKILL.md 的合成 unrelated-data 也得到 remove plan。 |
| A01-06 | P2 | FAIL | `scripts/deepgame.py:341-349,384-404` | staging 建立失敗且尚未移動任何檔案時會遺留 lock，後續合法操作全部拒絕。 |

## 可重現證據及修正

- **A01-01 真實 CLI**：`python3 -B scripts/deepgame.py route --request 'compare Unity and Godot' --conflict game-engine-selector --installed /tmp/deepgame-pure-review-directory-not-installed` 回傳 `status=ok; skills=[game-engine-selector]; missing=[]`。第二例 `--request 'Godot scene lifecycle' --engine-version 3.5 --conflict game-engine-selector --installed /tmp/deepgame-pure-review-directory-not-installed` 為 clarify 但仍漏掉已知衝突／缺失；比較要求的 `--scope read-only` 警語也未套用。預期所有非空 skills 結果走同一 finalizer（衝突阻擋、缺失列出、唯讀警語、版本與 scope）；補比較與版本 fallback 反例。
- **A01-02 真實函式**：`route("fix Godot scene", engine_version="4.8")` 為 clarify／空 skills，儘管 catalog 明確存在 `godot scene` trigger。精確匹配 engine rows 的特定 trigger，仍拒絕無動作的裸引擎名，保留最小集合與依賴。補 Godot／Phaser 專屬操作及裸引擎負向。
- **A01-03 真實函式**：`route("Godot遊戲架構", engine_version="4.8")` 為 ok、engine=null、skills=[game-architecture]；`route("修正Godot場景生命週期")` 同樣不識別 Godot。對 ASCII phrase 使用 ASCII 字母、數字、下底線／連字號 boundary，讓漢字相鄰不是命中阻擋；加入不加空白的中文測試（且不能匹配英文單字內 false positive）。
- **A01-04 真實函式**：`route("React Three Fiber scene lifecycle", engine_version="9.8.2")` 為 clarify＋selector；QA fixture C 傳 Three revision `0.181.0` 因而通過，未覆蓋 R3F 自身 version。保留 alias 來源分辨 adapter family（或明示必須傳 Three.js revision、另列 R3F Version 並清楚提示），實際配對仍查 lockfile。不能把 9.8.2 當 Three.js 9.x 通用相容性。
- **A01-05 純函式 mock，全部檔案操作未執行**：用 `patch.object(load_manifest, return_value={"format":1,"skills":{"unrelated-data":{"version":"anything","files":{"notes.txt":"a"*64}}}})`、`snapshot` 回同一 digest、`Path.exists` 回 True，`build_plan(..., ["unrelated-data"], "uninstall", VERSION)` 實際輸出 `[{"id":"unrelated-data","action":"remove","files":{"notes.txt":"aaa..."}}]`。manifest 不是可信安全憑證；至少要求 known catalog ID、SKILL.md 檔案項、版本／格式符合先前管理策略，不接受未知目錄或任意紀錄。若跨版移除已退役技能，請保守要求人工核對，不默默移除。同時記錄 manifest 信任邊界；同帳號惡意竄改無法靠 hash 自證來源。以合成未知 ID＋無 SKILL.md 各做回歸。
- **A01-06 全記憶體 mock**：令 target 與 lock 為 MagicMock，`build_plan` 回空計畫，`tempfile.mkdtemp` 注入 OSError("synthetic disk full")，`transact` 後得到 `lock.mkdir=1 lock.rmdir=0`。期望正常 rollback 或未開始 staging 的失敗釋放 lock；只有 rollback incomplete 留 recovery 檔及 lock。加測 staging 初始化失敗、move 正常失敗與原有不完整 rollback 的保護。

## 通過及未跑範圍

- **PASS（本次獨立重跑）**：`python3 -B scripts/deepgame.py validate` 36；`python3 -B scripts/build_catalog.py --check` byte-identical；`python3 -B tests/scenarios/qa_routes.py` 15/15，覆蓋既有 routing fixtures 而不是上列新增反例。 `install --engine-collection godot --target /tmp/deepgame-pure-review-never-created --version 1.0.0` default dry-run 回 3 項、實際目的地不存在；沒有寫入。
- **PASS（讀取靜態）**：Agent04 6 skills 與按需 references 明確適用／排除、前置、實作流程、可驗證及 stop gates；QA rubric 區隔 synthetic、真實 engine、裝置和模型品質；QA branch 無外部腳本執行；來源 ledger 的 commit/License 狀態、網路及依賴限制清楚。抽核官方 [OpenAI Build Skills](https://learn.chatgpt.com/docs/build-skills)、[Copilot Agent Skills](https://docs.github.com/en/copilot/concepts/customizations/agent-skills)、[Grok Build Skills](https://docs.grok.com/build/agents-window/skills)、[Gemini CLI](https://geminicli.com/docs/cli/skills/) 實際存在，兼容矩陣未假裝 native 加載已測。Agent04 Unity repo 授權欄 NOASSERTION 屬 metadata 範圍；整合報告應交叉引用另有精確 pin LICENSE.md 的 Companion License 結論。
- **PARTIAL**：Phaser 4.3.0 policy 目前有意 clarify（原 fixture G 明確如此），並不是不安全錯配；請明載 v4 探索／工作流文件存在，但路由 coarse allowlist 僅 v3、v4 API NO RUN，不宣稱「v4 支援已驗證」。若修正版本 guard，補相應正負例。Installer cooperative lock 非外部 concurrent writer／跨程序安全保證；文件只保證同工具預檢與一般 in-process rollback，建議明示關閉其他寫入者並驗證目錄；斷電、非合作 TOCTOU NOT RUN。若直接安裝不 validate，應對選取的 SKILL.md 檢查 shape；這不代替來源信任。
- **NOT RUN（自主只讀限制）**：26 個含暫存寫入的完整 unit/integration tests 未由此 reviewer 重跑（root 的基準測試報告需留存），真實瀏覽器互動、手機、Unity、Unreal、Rust runtime、本庫 native agent discovery、GitHub Actions、外部服務、模型品質和真實 Token 量測均未在此審查執行。禁止把 mock 或路由結果升級為 host 驗收。未修改專案或外部環境。

完成條件：修復 A01-01 至 A01-06，新增重現回歸，完整測試及本審查最小 probe 複驗；穩定版前清除阻擋缺陷，保留既有 NOT RUN。不要求無限增功能或完整商業引擎／所有平台驗證。
