# 目前狀態

1.1.0 美術候選版基於 1.0.1 的提交 `2440173a717d426a748fe28e513e3272bd4ee41e`。共 45 個技能。[本次實測](reports/validation/art-1.1.md)與[版本使用方式](docs/usage/README.md)已記錄。未自動合併、發行、部署或修改遊戲專案。審查合併時應先確認 1.0.1 路由修正已保留。

## 1.0.1 修正紀錄

1.0.1 修正候選版，以已發布的 v1.0.0 提交 `c2bd8b8adb79e0ecfc164fcf29a6b646b977db46` 為基準。F01–F05 已在 Linux 通過[本機驗收](reports/validation/router-1.0.1.md)。固定功能提交與[讀取方式](docs/usage/README.md)可用於審查。此變更保留 36 個技能，未變更安裝器交易邏輯。合併與發行另行決定。

## 1.0.0 發行前紀錄
v1.0.0 本機 Release Candidate：36 個 Skills、四個分支已整合、四組交叉審查原始 NO-GO/條件 GO 後一次 bounded 修正，固定修正 SHA 20647b7cbea2a2da2abf8fe73657792fe360aec1 四組獨立複驗 GO（僅本機範圍）。測試見 reports/validation；所有未驗證宿主明列。
GitHub 私有 repository 已由使用者建立、連接器存取權已驗證。22 個本機提交已重建原 parent 拓撲，121 檔案完全相符；RC1 本地包歷史不被更改。正式 main/Release/Tag 狀態由 GitHub PR 與發行記錄確認，不以文件宣稱為證據。未公開、未部署、未使用真實資料。
