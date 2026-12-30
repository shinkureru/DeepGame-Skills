# 1.1.0 遊戲美術驗證紀錄

2026-12-30，Linux 本機，作者自查。基準 [1.0.1 路由分支](https://github.com/shinkureru/DeepGame-Skills/commit/2440173a717d426a748fe28e513e3272bd4ee41e)，受測功能提交 [f2325abcd815bdfddabe6a96de4445172fd8a1e2](https://github.com/shinkureru/DeepGame-Skills/commit/f2325abcd815bdfddabe6a96de4445172fd8a1e2)，檔案樹 `e5fe15d061c537063ba2ecf9e60cf820761b9f47`。後續說明文件不更動功能。未以 1.0.0 交叉審查結果替本次背書。

| 狀態 | 測項 | 結果與限制 |
|---|---|---|
| PASS | Python 3.12.16 | 索引重建逐位元組相同。validate 共 45 個技能，unittest 61 項全數通過 |
| PASS | [美術路由與素材檢查](../../tests/test_art_production.py) | 69 組精確集合、7 組模糊或禁用案例、9 個新技能共 250 個觸發詞逐項驗證。另測唯讀、引擎、已知衝突、入口及參考檔變更、PNG 標頭與切片資料。這些案例包含在上述 unittest 中 |
| PASS | 路由情境 | 15 組，涵蓋範圍變更、相容性、缺失與衝突 |
| PASS | 玩法模型及平衡自測 | 8 項模型與 8 項平衡檢查，均為合成資料 |
| PASS | Node 24.24.0 | 9 項純規則測試，含音訊資源歸屬和戰鬥判定 |
| PASS | Blender 4.3.2 | 原創幾何模型以 Cycles CPU 轉繪兩姿勢、八方向。環境缺少降噪元件，明確停用降噪並提高至 96 samples |
| PASS | Godot 4.8.stable.official.6b1d9928d | headless 場景進出 10 輪。另以 Image、AtlasTexture、SpriteFrames 讀取 16 格，逐格 RGBA 完全相同，8 組每組 2 格，JSON 座標回讀一致 |
| PASS | 反例 | 重複格、錯誤尺寸、缺少格子與已存在輸出目錄皆回傳非零。未接受無效資料或覆寫原有成品 |
| PARTIAL | 視覺 | 深淺背景縮圖自查。調整手臂後朝西可見提燈。西北向有自然遮擋，兩姿勢相近，不宜單獨作為動作提示 |
| PASS | 隔離升級 | 暫存 HOME、CODEX_HOME 及全新 Git 專案。從 1.0.1 的 36 個升級 36 個並新增 9 個。預覽不寫檔，實際安裝與原始檔雜湊相符，再裝 45 個均 unchanged，移除後清空清單 |
| PASS | Codex CLI 0.172.0-alpha.2 | app-server 的 skills/list 回報 repo 範圍 45/45 enabled、0 載入錯誤。暫存目錄下 CLI 無法建立 PATH 別名，不影響清單查詢 |
| NOT RUN | 其他環境 | 模型自主選擇與實際生圖服務、GPU 畫面、手機真機、Windows、其他代理宿主、完整遊戲、雲端 CI、獨立審查及發布 |

## 重跑

```sh
python3 scripts/build_catalog.py --check
python3 scripts/deepgame.py validate
python3 -B -m unittest discover -s tests -p 'test_*.py'
python3 -B tests/scenarios/qa_routes.py
python3 -B tests/scenarios/test_gameplay_models.py
python3 -B skills/game-balancing/scripts/balance_probe.py --self-test
node --test examples/web-card-rpg/rules.test.mts examples/phaser-2d/simulation.test.mjs examples/threejs-3d/ownership.test.mjs examples/mobile-lifecycle/audio-ownership.test.mjs
godot --headless --path examples/godot-game --script lifecycle.gd
```

[重建角色與切片](../../examples/fog-harbor/README.md)另有指令。最終圖集 PNG 的 SHA256 為 `65e7061f852ad02686592bca6a1852fa0d2fabc398dd47b601f59ce2c127a904`。JSON 為 `e29bd6d15358b193888702f8618f3165eb349c014867f826dbddaa3b7d291a48`。最小透明邊 16 px。這些值只驗證隨附檔案。

隔離驗證使用專案內 `.agents/skills` 作目標。針對兩個指定版本各自列出 skills 目錄，以對應版本 CLI 逐一傳入所有 `--skill`，依序執行預覽、安裝、升級預覽、升級、重裝。每步比對 manifest 和每個技能的檔案清單及 SHA256。對暫存專案執行 skills/list 並要求 forceReload。最後只移除本次測試安裝的技能，未操作使用者現有專案。
