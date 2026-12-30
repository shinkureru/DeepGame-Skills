# DeepGame Skills 1.1

**45 個可獨立安裝的遊戲開發技能**，含 9 個新美術技能。1.1.0 是私有開發候選版，承接 1.0.1 的路由修正。[使用指南](docs/usage/README.md)提供固定提交，已發行版本請查[正式發行頁](https://github.com/shinkureru/DeepGame-Skills/releases)。

## 先看美術範例

[![霧港掌燈人，八方向與兩個姿勢](examples/fog-harbor/keeper.png)](examples/fog-harbor/README.md)

[製作與重建](examples/fog-harbor/README.md) · [自然語句與分工](docs/usage/art-1.1.md) · [研究與採用理由](research/art-animation-audio/visual-sources-1.1.md) · [本次驗證](reports/validation/art-1.1.md)

## 快速開始
1. 取用指定提交的完整原始碼，核對 VERSION。若使用正式發行 ZIP，請核對該版本的 SHA256。使用 Python 3.10 以上，無須第三方套件。
2. `python3 scripts/deepgame.py validate` 確認目錄／索引；`python3 scripts/deepgame.py list` 列出技能。
3. `python3 scripts/deepgame.py route --request "Phaser enemy AI" --engine phaser --engine-version 3.90.0` 取得最小集合：Enemy AI、Lifecycle、Phaser、System Testing；不載入 Unity、Unreal、發行等。
4. 先閱讀 [安裝方式](docs/installation/README.md) 及 [跨代理相容性](docs/integration/compatibility.md)。指定實際專案技能目錄，以 --dry-run 預覽，確認後才 --apply。亦可不安裝，依 [使用說明](docs/usage/README.md) 直接按需讀取技能。
5. 明確的任務、引擎／版本、平台及現有規範優先。路由只提供計畫，永遠不執行外部工作、不自動部署、也不授權額外操作。

## 內容
- 選型／架構：選型、核心架構、生命週期、存檔、多人同步。
- 8 個引擎／框架專屬 adapters：React/TypeScript、Phaser、PixiJS、Three.js/R3F、Godot、Unity、Unreal、Bevy；其餘 13+ 方案在 [引擎對照](skills/game-engine-selector/references/engine-matrix.md)，不假裝已實機相容。
- 玩法設計與系統：8 個，合併高度重疊主題，涵蓋概念、關卡、戰鬥、物品、平衡、程序化、敵人 AI、任務敘事。
- 美術創作與審查共 9 個，涵蓋美術指導、角色、場景、道具、卡牌、像素、材質、主視覺與唯讀審查。
- 素材／動畫／音訊與呈現共 8 個，素材管線至引擎、生命週期、手機效能及可及性。
- 工程品質、測試、效能、協作及發行：6 個。
- Router：1 個，獨立安裝或手動讀取；完整方案以 catalog 與 CLI 篩選。

## 驗收與證據
[完整技能索引](catalog/skills-index.json)、[路由規則](catalog/routing-rules.json)、[研究來源](reports/research/README.md)、[驗收與限制](reports/validation/README.md)、[四份交叉審查與複驗](reports/audits/README.md)、[上下文讀取量比較](reports/validation/token-efficiency.md)、[GitHub 匯入收據](reports/GITHUB_IMPORT.md)。
實際測試為 Linux 本機、純規則與合成場景、Godot headless 及 CLI；不宣稱整個遊戲引擎、真實 iOS/Safari、GPU 或各 AI 客戶端已實測。本站為私有開發成果；公開與正式發布由使用者決定。
