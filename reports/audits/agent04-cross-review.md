# Agent 04 獨立交叉審查：引擎組與共享核心

審查基準：`4bbb9bf556933322f51c32815e130f3590f5afd4` 整合樹；Agent 01 `5fad34edb381094bd17828675c7f0ba38c08617d`。查閱時間 2026-12-29 台灣。審查者未撰寫 Agent 01 或 Dot 核心實作；QA fixture 是本人撰寫，重跑只作證據，不能單獨當作第三方驗收。審查不寫原碼：雲端 Linux 子代理唯讀，Python 3.12.16、Node 24.24.0。

## 結論

**初版 NO-GO（有阻擋級路由缺陷）。** Agent01 的 13 個技能內容靜態審查 PASS，未把個別引擎的生命週期/API 或商業授權混用。可攜標準、來源 pin、reference 逐層載入與執行權限限制均可接受；但 Dot router 在中文相鄰文字與 early-return 分支可選錯引擎、忽略明確已知衝突。修復後重跑獨立反例。源檔／manifest 安全前置、實際版本格式、跨引擎直接觸發另列 P2。

## 具體發現與修正

| ID | 嚴重度 | 結果 | 證據／位置 | 必要修正 |
|---|---|---|---|---|
| R04-01 | P1 阻擋 | FAIL | scripts/deepgame.py:131–135,168–195：`route("修復Unity動畫", engine="godot", engine_version="4.8.0")` 實得 ok, game-animation-pipeline, game-godot, game-lifecycle；Unity 與中文字相接時，Python Unicode \\w 令 ASCII 引擎名稱匹配失敗。無明確 engine 時也只選 generic，遺漏 Unity。 | ASCII 詞用 ASCII 字元邊界，不用 Unicode \\w；保留中文貼詞；加入「修復Unity動畫」明確 Godot 衝突與沒有 engine 時應推斷 Unity 的回歸。 |
| R04-02 | P1 阻擋 | FAIL | scripts/deepgame.py:192–202 vs 241–251：`route("compare Unity and Godot",conflict=["game-engine-selector"],installed="/tmp/deepgame-qa-known-missing-491c")` 實得 ok、selector、missing=[]；無衝突但未安裝的比較情境也 missing=[]。成功比較使用 early return 跳過共通檢查。 | 所有非空技能結果（含比較與 clarify 的建議）通過共通安裝／衝突終結器；衝突 blocked 優先，未安裝清楚列出。兩條獨立回歸。 |
| R04-03 | P2 | FAIL | scripts/deepgame.py:206–225：`route("Unity ScriptableObject",engine_version="6000.0.24")`、`route("Godot scene",engine_version="4.8.0")`、`route("pixi ticker",engine="pixijs",engine_version="8.24.0")` 均 clarify, []。Agent01 metadata 中的 specific adapter triggers 完全未用來形成 direct match。 | 若有確切 engine、版本適用且 adapter 的具體 trigger 匹配，直接選 adapter；僅裸引擎名稱仍可 clarify（過濾 bare-name/alias）。保留 no-match 行為。 |
| R04-04 | P2 | FAIL | scripts/deepgame.py:180–184：Unity `6000.0.24f1`、本機 Godot 版 `4.8.stable.official.6b1d9928d`、Three.js 官方 revision `r188` 在該引擎有效任務均 clarify。並不誤用 API，但無法採用實際宿主版本字串。 | 只正規化已查證的官方格式，維持 coarse family guard。測 Unity 6 f1、Godot4 stable full、r188；Unity 2022 / Godot3 / unknown text 應拒絕；文件明示 Phaser 4、Pixi7 尚未在 v1 作 adapter 版本範圍，Bevy/Three minor 不保證相容。 |
| R04-05 | P2 | FAIL | scripts/deepgame.py:220–222：`route("修復遊戲架構，不部署，不發布或上架")` 選 game-release-management。route 本身純諮詢不部署，卻忽略常用明確否定。 | 對常見明確禁止部署/發布（中英）擴充否定，保留合法「打包但不部署」需先讀意圖、不可把路由當權限。測「不部署，不發布或上架」。 |
| R04-06 | P2 | FAIL（靜態證據） | scripts/deepgame.py:436、306–325、56–71：install 入口只 load_catalog/source_snapshot，沒有 selected skill_header + description drift 前置；不合格式、與目錄不符或不同 description 仍會被 copy，儘管 validate 會拒絕。未在本唯讀環境修改 fixture。 | 選中及依賴全部檢查 SKILL.md 語法與 catalog description 相符、source 檢查，dry-run/apply 同樣拒絕。以可寫的臨時合成 package 複製加入錯誤 header regression。 |
| R04-07 | P2 | FAIL（靜態證據） | scripts/deepgame.py:73–75、254–260；scripts/build_catalog.py:15：skill_header 先 read_bytes 再 source_files 檢查 symlink。本庫 validate/build 可先跟隨 source SKILL.md symlink，違反安全邊界；load_manifest :280–283 對既有非常規檔（FIFO）無 .is_file/長度檢查。未試製攻擊資料或碰外部檔。 | 在讀之前 reject symlink chain/非 regular，適度限制 metadata/manifest 長度；本機 fixture 測 symlink 讀被短路、manifest 非 regular 拒絕。 |
| R04-08 | P3 | PARTIAL | scripts/deepgame.py:333–404：apply 有 cooperative lock、前後快照和 rollback；非合作寫入可造成 TOCTOU（例如檢查空目錄是否存在與 rename 不是單一 no-replace 操作）；dry-run 未檢查 lock；manifest 只記 bytes，不保留模式。未做 hostile concurrency 破壞測試。 | 不宣稱防非合作 writer/惡意 manifest/斷電交易。文件要求 dedicated、先停 editor/同步程序、外部寫入者，manifest 與快照 hash 非權限憑證；可加 lock 的 dry-run 警告。 |
| R04-09 | P2 驗收缺口 | PARTIAL | examples/mobile-lifecycle/audio-ownership.test.mjs：E1 只對 happy-path 手工 ++/-- counter 斷言；沒有注入額外 AudioContext/RAF/listener/over-render 或 GPU 計數的漏清異常、比較定位前後、判斷異常證據。User Scenario E 明確要求模擬問題及隔離測試定位。 | 不需整遊戲；加至少一個帶故障 fixture，逐因子 probe，測到失衡才修正後恢復。分別標真實 FPS/Web Audio/GPU NOT RUN；現有模型最多 PARTIAL。 |

額外說明：Phaser v4.3、Pixi7、Unity7 或跨次版本 API 在這版僅參考；Agent01 SKILL 明示要查版本，沒有推薦錯誤 API。Unreal/Unity/Godot/Three/Bevy 原生／瀏覽器實機均不得從本審查推得通過。

## 重跑證據（唯讀安全入口）

| 項目 | 結果 | 實際命令／限制 |
|---|---|---|
| Agent01 所有 13 技能與 source pin、scope、schema | PASS（靜態） | 逐一閱讀 SKILL.md／engine-matrix／R3F reference、catalog/fragments/engine.json、research/engine-architecture/sources.md；git show 原分支 stat 共 17 路徑。實際 API 執行 NOT RUN。 |
| 來源抽查 | PASS／PARTIAL | Three [disposal](https://threejs.org/manual/pages/how-to-dispose-of-objects.html)、[Godot 4.8 SceneTree](https://docs.godotengine.org/en/4.8/tutorials/scripting/scene_tree.html)、[Unity 6000.0](https://docs.unity3d.com/6000.0/Documentation/Manual/execution-order.html)、[Bevy fixed timestep](https://bevy.org/examples/movement/physics-in-fixed-timestep/) 可讀，支持所有權／版本界線。Bevy docs.rs 的固定例子 web tool 未讀成功，官方 GitHub v0.20.1 對應 source 路徑可讀；不推斷上游發布狀態。完整第三方執行未跑。 |
| 目錄與 catalog | PASS | `python3 -B scripts/build_catalog.py --check` byte-identical；`python3 -B scripts/deepgame.py validate` 36 skills PASS。 |
| A–G route 回歸 | PASS 15/15 | `python3 -B tests/scenarios/qa_routes.py`；作者為本人，僅操作證據。另列上述獨立反例。 |
| B/C/E synthetic、A1 | PASS 5/5 | `node --test examples/phaser-2d/simulation.test.mjs examples/threejs-3d/ownership.test.mjs examples/mobile-lifecycle/audio-ownership.test.mjs` 4/4；`node --test --test-name-pattern A1 examples/web-card-rpg/rules.test.mts` 1/1。非 Phaser、React、3D/GPU 或音訊 runtime 驗證。 |
| Gameplay 可重現模型 | PASS 7/7 + 8 檢查 | `python3 -B tests/scenarios/test_gameplay_models.py` 7/7；`python3 -B skills/game-balancing/scripts/balance_probe.py --self-test` reports checks:8, PASS。為本機合成，不是產品使用者測試。 |
| 完整安裝器 mutation/scratch write A2、Godot headless | NOT RUN（本人）| 本審查環境唯讀；不繞過限制。整合者已另報 26/26、Node 6/6、Godot 10 次；不能把整合者的獨立 log 直接記為我的重跑。 |
| CI 設定 | PASS 靜態 / NOT RUN 遠端 | workflow_dispatch only；contents read，checkout persist-credentials=false，兩個 action 完整 SHA 已向官方 GitHub REST 確認存在：actions/checkout 11d5960a326750d5838078e36cf38b85af677262；actions/setup-node 49933ea5288caeca8642d1e84afbd3f7d6820020。未實際觸發 Actions。Workflow 使用 setup-node 的官方下載機制，非完全 air-gapped；本機 tests 本身離線。 |
| Native AI 接入/真實遊戲宿主 | NOT RUN | Codex CLI 僅 --version，0.172.0-alpha.2；Godot --version 4.8.stable.official.6b1d9928d；Chromium shim 無實際 binary。其它架構視覺和 device、跨工具啟用、實際模型上下文／計費 token／成功率 NOT MEASURED 或 NOT RUN。 |

指定範圍內完成 P1/P2 修改後，需以該固定新提交複驗。無任何遠端寫入、付費、部署或使用真實玩家資料。
