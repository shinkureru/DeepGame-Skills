---
name: game-release-management
description: "Prepare, validate, package, and document a game release candidate for web, desktop, or mobile with reproducible artifacts, rollout gates, and rollback checks. Use when building or packaging a release; no publishing without explicit authorization."
---

# 遊戲打包、發布與回滾

## 適用與排除
交付 Web、Windows、macOS、Linux、Android、iOS 或發行平台的候選。優先使用專案現有打包鏈。此技能不建立商店帳戶、不購買授權、不給用戶設定憑證、不自動部署或公開。

## 前置
確認允許的 repo、分支、固定 commit、版本、包內容、目標 OS／架構／商店、私有交付或公開。記工具鏈、lockfile、引擎版本、build command、執行環境、第三方資產授權。簽名金鑰只走核准簽名工具，不讀取或揭露。

## 執行
1. 再現建置由乾淨固定提交建兩次。穩定輸入、檔案順序、mtime、權限、路徑和工具版本；無法移除簽名、時間戳等非確定性時分開比較未簽名輸出與正式簽名包，明示差異。
2. 驗證包內容 allowlist、manifest、授權、入口、依賴、SHA-256；在新資料夾解包，以合成資料實際啟動與跑核心遊戲路徑。更新和回滾分別驗證存檔相容，不允許隱性遷移或回滾覆寫。
3. 依平台測 Windows/macOS/Linux 的執行環境與架構，網頁路由 base/資源快取和觸控，行動版生命週期/權限和真實設備。CI 能建置不等於各平台可啟動。
4. PR 測試用最低權限；固定外部 action 至已驗證完整 commit；不在高權限 job 跑未受信任 PR 程式。分離建置、驗收和經授權的發布，避免出貨意外的測試資料、debug 入口或祕密。
5. 正式 release 僅在批准的目標且阻擋級缺陷已清除：比對 tag、HEAD、SHA、可見性、附件、更新及回滾說明。Unverified/blocked 要標記 RC 或 Preview，缺少發布能力時交 ZIP／測試報告，不說已發。

## 常見錯誤
在「可以包」後就宣稱可跑；用移動 tag 代替 commit；不檢查 GitHub Pages 是否符合可見性；混淆商店草稿與發布；把簽名後非確定輸出聲稱為雙建位元相同。

## 驗證與停止
最終清單有 SHA、版本、可攜包、雜湊、素材授權、測試和已知限制。目標引擎／簽名／商店或實體裝置缺少時，標 NOT RUN 或 BLOCKED。完成已授權的包和交接即停止。按需才讀 [平台和安全門檻](references/release-gates.md)。
