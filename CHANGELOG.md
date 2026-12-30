# Changelog

## 1.1.0 — 遊戲美術候選版

- 新增 9 個美術技能與逐項參考，原有 36 個 ID 不變。補充素材、圖集、動畫、3D、特效及 UI 流程。
- 路由區分卡圖、技能圖示、卡框和戰鬥。只做美術驗收時維持唯讀。指定安裝目錄後會比對選中技能的既有檔案。
- 新增霧港掌燈人原創模型腳本、圖集、座標檔及 Godot 回讀驗證，附[研究紀錄](research/art-animation-audio/visual-sources-1.1.md)和[測試範圍](reports/validation/art-1.1.md)。

## 1.0.1 — Router 修正候選版
- F01、F03 修正手機音訊範例，新增繁中口語的情境判斷，模糊輸入保留澄清。
- F02 分開指定 React 外殼與 Phaser 或 Three.js 的版本，保留其他引擎與版本衝突檢查。
- F04、F05 區分唯讀參考與禁止載入，套用引擎技能的排除條件。route 與 measure 均保留限制。
- 36 個技能 ID 不變。新增[使用指南範例](docs/usage/README.md)與[回歸證據](reports/validation/router-1.0.1.md)。

## 1.0.0 — 本機 RC
- 36 個獨立 Skills，四領域 35 + Router 1，原創按需參考及 balance helper。
- 18 個前期候選來源及多數額外官方/開源工具逐域評估；授權不明不 vendoring。
- 離線索引、路由、版本、衝突、缺失、收斂、safe install/dry-run/uninstall。
- 初版交叉審查發現 CJK 引擎漏匹配、selector gate、版本／否定／特定操作、來源/manifest 及 stage lock、卡牌輸入與 instance 及行動診斷缺口；限範圍修復，四組複驗 GO。
- 合成模型、Godot 4.8 headless 及安裝器回歸；實機和 AI client 未宣稱通過。
- 原 RC 交付後，使用者建立 Private repo；22 個提交與相同樹已匯入。正式 GitHub Release 以 tag 與 release 實際記錄為準，手動 CI 未跑。
