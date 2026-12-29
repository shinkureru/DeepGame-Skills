# DeepGame Skills 1.0.1 路由回歸

基準為已發布的 v1.0.0 `c2bd8b8adb79e0ecfc164fcf29a6b646b977db46`。本次功能提交為 `25b0f92c7a513a75d4b2a0a0394c0a70a7cf29ec`。後續文件提交另含無參數 iPhone 原句測試，以下數字以包含該測試的 PR 為準。範圍為開發者本機回歸，原版獨立審查與歷史報告保留。

## 兩版行為

| 問題 | v1.0.0 重現 | 修正後結果 |
|---|---|---|
| F01 手機音訊 | `fix mobile audio performance` 加 iOS 只回傳 clarify | PASS，音訊、效能分析、行動最佳化、生命週期 |
| F02 外殼 | React + Vite + Phaser 和 React + Three.js 都被判衝突 | PASS，區分外殼和引擎，掛載工作才加 React 等相關規範。Unity 與 Godot 衝突、Phaser 4 或 React 17 仍須釐清 |
| F03 繁中 | 「我的 iPhone 一開音樂就很卡，關掉就超順。」無參數退出碼 2、清單空白 | PASS，同 F01 四個技能，退出碼 0。另驗證 18 組繁中情境，含追擊、回合扣血、引擎選型。單說「有點卡」仍需釐清 |
| F04 修改範圍 | Phaser 敵人 AI 禁改 game loop 時回傳 blocked | PASS，生命週期列入 readOnlySkills。禁讀必要規範仍 blocked，禁讀選用規範則略過 |
| F05 排除 | `React game, backend only` 誤選前端規範 | PASS，無其他精確命中時回傳 clarify。遊戲架構任務仍可選架構技能 |

[使用指南](../../docs/usage/README.md)的 7 條命令均已執行，安裝範例以 dry-run 預覽 5 個技能。重現新增測試可執行 `python3 -B -m unittest discover -s tests -p 'test_router_patch.py' -v`。

## 本機證據

環境為 Linux、Python 3.12.16、Node v24.24.0、Godot 4.8.stable.official.6b1d9928d。Python 與 Node 指令見[手動工作流程](../../.github/workflows/check.yml)。以下各組有重疊，分開計數。

| 驗證 | 結果 |
|---|---|
| 索引重建與 CLI validate | PASS，逐位元組一致，36/36 |
| Python unittest | PASS，原 40 項和新增 13 項共 53/53 |
| qa_routes、gameplay_models、balance_probe | PASS，分別 15/15、8/8、8/8 |
| Node 合成測試 | PASS，9/9 |
| `godot --headless --path examples/godot-game --script lifecycle.gd` | PASS，原生 SceneTree 進出 10 次 |
| 隔離專案升級 | PASS，安裝 1.0.0 全部 36 個技能，1.0.1 預覽不改檔、更新後逐檔 SHA256 與來源和 manifest 一致。重裝全數 unchanged，移除後登記數 0 |
| Codex CLI 0.172.0-alpha.2 | PASS，暫存 HOME、CODEX_HOME 及專案 .agents/skills，app-server 的 skills/list 強制重掃得 repo 36/36 enabled、0 errors。暫存目錄略過 PATH 別名建立，未開啟模型回合 |

`measure` 以 Phaser 3.90.0 的「Phaser enemy AI」計算，四個技能入口 8,140 bytes，加索引 25,027 bytes 共 33,167 bytes。完整 36 個入口為 80,319 bytes。模型 Token、品質及額度節省均未量測。

## 限制

Router 依有限規則選取規範，仍需核對原始限制和鎖檔。GitHub Actions、跨模型遵循、ChatGPT 或 Dot 自動載入、Windows、macOS、真實 iPhone 及瀏覽器遊戲引擎均為 NOT RUN。音訊案例僅驗證技能選取，未執行遊戲效能測試。
