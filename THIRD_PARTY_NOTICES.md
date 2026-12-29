# 第三方來源
本庫預設原創流程、未隨附第三方程式碼、素材、授權引擎或第三方 Skill。研究引用及授權狀態見 research/ 各領域檔案。引用不等於採用或相容性驗證。

CI only (not bundled; GitHub-hosted workflow NOT RUN):
- https://github.com/actions/checkout — v4 resolved to 11d5960a326750d5838078e36cf38b85af677262 (2026-12-29 UTC; GitHub API). No persisted credentials; read-only job.
- https://github.com/actions/setup-node — v4 resolved to 49933ea5288caeca8642d1e84afbd3f7d6820020 (same date; GitHub API). Downloads explicit runtime only within CI, no npm install. Verify upstream action code before activating CI; references not copied into package.
Repo-level metadata on 2026-12-29 confirmed MIT for both actions/checkout and actions/setup-node, non-archived; neither action is vendored. Remote CI is opt-in and NOT RUN.
