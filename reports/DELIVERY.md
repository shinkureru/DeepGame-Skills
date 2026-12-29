# DeepGame Skills 1.0 — 本機 Release Candidate 交付
2026-12-29（台灣）。Repository 目標 shinkureru/DeepGame-Skills，預設 Private。原 RC 交付時連接器 404；使用者隨後建立指定 Private repo，連接器存取已核對，22 個提交維持 parent 拓撲且 tree 完全相符。詳見 [GitHub 匯入收據](GITHUB_IMPORT.md)。正式 v1.0.0 tag/release 必須另外驗證；禁止以來源匯入或本機 GO 聲稱已發布。保留本機 Git bundle 與可攜 ZIP。

## 使用模型與分工實際結果
四個原生子代理均指定 GPT-6.2 Sol Extra High（xhigh）；平台可驗證的是配置與實際工作結果，實際後端降級／Token telemetry 不可驗證。各代理獨立研究和原創 handoff，唯讀雲端限制由 Dot 將文件逐一寫入對應 worktree、Git 提交；沒有擅改外部 repo。
| Agent | 交付 | 本機領域 Commit | 審查對象 |
|---|---|---|---|
| 01 | 13 skills、2 refs、研究/索引 | 5fad34edb381094bd17828675c7f0ba38c08617d | 04 |
| 02 | 8 skills、7 refs、balance/合成測試 | e289fba2fbac67b36a9681c7b5d760a88eeb7fc2 | 03 |
| 03 | 8 skills、8 refs、來源/索引 | 37d4c88ced9cd4822ab7561e67c3d1da0a2659d4 | 02 |
| 04 | 6 skills、6 refs、相容性、15 CLI fixtures | 0f831c7af4c5db3436809b779db433a60524a5b7 | 01 |
| Dot | Router、安裝器、索引、整合、Scenario A–G、單輪修復、交付 | 初版 4bbb9bf556933322f51c32815e130f3590f5afd4；修復 20647b7cbea2a2da2abf8fe73657792fe360aec1 | 最終整合 |

## 36 Skills 與核心功能
8 引擎 adapters、4 架構、1 選型、2 設計、6 gameplay、8 presentation、3 QA、1 效能、1 協作、1 release、1 router。每技能原創、可選取，metadata／references 按需，停止條件清楚。研究文件涵蓋早期全部候選與更多成熟官方來源。來源研究、索引、相容性、安裝說明、授權與 Attribution、主交接檔均在 ZIP 內。

## 驗收與待辦
[驗收總表](validation/README.md)；[四份交叉審查及重驗](audits/README.md)；[來源](research/README.md)；[Token 成本比較](validation/token-efficiency.md)。本地 GO：36 個格式、40 核心、15 路由、8 玩法、8 balance、9 JS/TS、Godot headless 10 cycles、4 獨立複驗。真實宿主或正式部署的 NOT RUN 不混為通過。Actual model tokens/model-quality comparison NOT MEASURED。
後續：來源已匯入；GitHub PR、merge、tag、release 需依實際記錄確認。若 release 工具不支援，不繞過；不重做本階段開發，不開往 v1.1。
