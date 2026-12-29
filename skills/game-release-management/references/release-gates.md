# 最小平台及交付門檻

| 目標 | 必查 | 缺口怎麼回報 |
|---|---|---|
| Web | 路徑 base、啟動、資源 404、快取更新、鍵／觸控 | loopback ≠ 部署；GitHub 私有 repo 不代表 Pages 網站私有 |
| Windows/Linux/macOS | 清空安裝目錄、對應架構、必要執行環境、啟動／操作／退出、存檔讀回 | 在 Linux 建 Win/macOS 包只證明 Build，不證明 Runtime |
| Android/iOS | 模擬器及真機各標據、權限拒絕、背景／前景、觸控／音訊、簽章 | 沒真機或簽名時 NOT RUN；不宣稱上架 |
| 商店 | 帳戶、審查、授權、定價、受眾及可見性確認 | 僅驗收候選包不等於可發布；禁止自行購買或公開 |
| Skill ZIP | 檔案順序/日期、離線/選裝、版號、校驗、附必要授權 | 比對兩次 ZIP 雜湊、乾淨目錄試用，持續記錄相容性限制 |

參考：[Reproducible Builds 時間規格](https://reproducible-builds.org/docs/source-date-epoch/)、[GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository)、[GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)、[Steamworks Release Process](https://partner.steamgames.com/doc/store/releasing)、[itch.io Butler](https://itch.io/docs/butler/)。這些是流程的權威參考，不代表已使用帳號、發布、付費或驗證平台。
