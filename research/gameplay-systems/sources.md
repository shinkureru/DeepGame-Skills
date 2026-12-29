# 玩法、數值與關卡研究

核對日：2026-12-29（台灣）。主要證據：GitHub API 的 repository、commit、release、tag 與固定 SHA 的 README／LICENSE／具體檔案；其他為原作者論文、官方技術文件或開發者演講。GitHub 官方資訊中沒有可靠的 latest release 以固定 commit 為主。資料來源的「已讀」是靜態核對，不等同安裝、審計所有原始碼或引擎程式實測。本庫沒有採用任何下列第三方程式、素材、音樂、MCP 或安裝腳本。

## 候選既有 Skills

| 名稱與原始固定證據 | 授權／維護 | 引擎與技術價值 | 局限、依賴及決策 | 驗證 |
| --- | --- | --- | --- | --- |
| [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/07bce98d05ba2a91b191a1e5fc543d9ea53dc6d1)，HEAD 2026-12-27；[v3.1.0](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/releases/tag/v3.1.0)，2026-12-20 | Apache-2.0，[NOTICE](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/07bce98d05ba2a91b191a1e5fc543d9ea53dc6d1/NOTICE)；未封存，近期更新 | 引擎中立卡牌、AI 與按情境載入；版本必須讀各引擎模組，未聲稱全支援 | `game-loop` 的不設迭代上限等行為不適合本庫；repo 有 Python CLI、包裝與評測腳本，執行可能需要本機工具或額外權限；未測網路行為，不執行。**REFERENCE**：只參考按情境分科與原生功能優先，不直接裝或改寫其檔案。 | 實讀 game-loop/card-game/AI SKILL、NOTICE 與 scripts 目錄；執行 NOT RUN |
| [ThiagoFdaSLopes/game-dev-skills](https://github.com/ThiagoFdaSLopes/game-dev-skills/tree/0b57f930cee5fcb5fb4b3f90cf6e41b180e43445)，[v0.2.0](https://github.com/ThiagoFdaSLopes/game-dev-skills/releases/tag/v0.2.0)，2026-10-19 | MIT、未封存，10 月版後續發展未知 | 引擎中立流程；game-plan 分解相依決策、限制在規劃、區分證實和推定 | 特定工作流需 project profile、共同文件及追加欄位，不能推定所有代理可用；repo 有 Node mjs 檢查工具，未執行、其網路行為未驗證。**REFERENCE** 僅用於合約設計概念，不安裝。 | 實讀 game-plan 和 LICENSE，工具／代理 NOT RUN |
| [agioracle/web-game-development-skills](https://github.com/agioracle/web-game-development-skills/tree/9dd0ca6607308e128f0d3d679a7dc9595e8f5035)，2026-05-30，無已核對 release | MIT、未封存；約 7 個月無可見新 HEAD | Phaser／Three.js／R3F 的網頁生命週期與資產、玩法模擬／呈現分離；未逐一確認版本 | 整體採瀏覽器優先的入口，非原生引擎通用；有 Python sprite 腳本及多個 starter。其外部安裝與網路行為未測，未授予附加權限。**REFERENCE** 不作依賴與路由入口。 | 實讀 SKILL、LICENSE、references/scripts 目錄；執行 NOT RUN |

## 成熟開源遊戲、框架與元件

| 名稱／原始網址和版本 | 授權與維護 | 版本／可參考項 | 依賴、局限與採用決策 |
| --- | --- | --- | --- |
| [boardgame.io](https://github.com/boardgameio/boardgame.io/tree/47adef2b46e375999931209ba7b41e9654c506e1)，HEAD 2026-10-26 | MIT、未封存，近期 HEAD；latest GitHub Release 未驗證 | JS/TS；phase/turn/stage、可序列化規則和渲染分離 | JS runtime／package manager，線上整合可能涉及服務；本庫不用其伺服器或套件。**REFERENCE**，已查 concepts、phases，執行 NOT RUN。 |
| [The Battle for Wesnoth](https://github.com/wesnoth/wesnoth/tree/8b1156967b98277fabdb059e33973c25d460e59e)，HEAD 2026-12-29 | README：程式 GPL v2+，部分新視聽素材 CC BY-SA 4.0；近期更新 | C++、WML/Lua；[單位資料、抗性、成長](https://wiki.wesnoth.org/UnitWML) | 完整遊戲有工具鏈、素材及多人網路。**REFERENCE**，實讀 README/WML；不得引入第三方程式碼或素材，執行 NOT RUN。 |
| [OpenTTD 16.0](https://github.com/OpenTTD/OpenTTD/tree/c86acf0b05839aa7b973bef5f8591a60caa8a13a)，release 2026-12-19；HEAD 更新 2026-12-28 | GPL-2.0 及個別第三方例外；固定版 [economy.cpp](https://github.com/OpenTTD/OpenTTD/blob/c86acf0b05839aa7b973bef5f8591a60caa8a13a/src/economy.cpp) 的標頭明確為 v2 | C++，週期收入／支出及狀態應計、整數溢位考量 | 完整遊戲需編譯、資料與可選網路；帳目觀察 **REFERENCE**，技術／授權不宜把原碼抽入本庫；執行 NOT RUN。 |
| [Cataclysm: DDA](https://github.com/CleverRaven/Cataclysm-DDA/tree/2fa0787ab96e4d905e86a77ebbb08f07a5c59712)，[0.I-1](https://github.com/CleverRaven/Cataclysm-DDA/releases/tag/0.I-1)，2026-09-20；HEAD 2026-12-29 | 主要 CC BY-SA 3.0，混合第三方授權，未封存、近期更新 | C++ 與資料驅動 JSON；回合制生存、持久資源與時鐘規模案例 | 完整遊戲規模大且有工具鏈與外部依賴，無引擎封裝可直接採用。**REFERENCE**，實讀 README／LICENSE，執行 NOT RUN。 |
| [rot.js](https://github.com/ondras/rot.js/tree/46782e248c2db9d379a5e4f13bb8323f18dff04b)，[2.2.1 tag](https://github.com/ondras/rot.js/tree/v2.2.1) 已 dereference | BSD-3-Clause；2024-11-13 HEAD，未封存，成熟但非最近活躍。API latest GitHub Release 顯示歷史 v0.5.0，不能當目前 package 版本。 | JavaScript、ES Modules；固定 package.json 2.2.1，地圖、RNG、FOV、尋路 | 若現有相符 JS 專案可評估，不採用系統綁定；直接 npm install 需明示依賴與網路，不在本庫執行。**REFERENCE**，靜查 README／package/tag；執行 NOT RUN。 |
| [libtcod 2.3.4](https://github.com/libtcod/libtcod/tree/ef394e3637571c05af92f192b48f66d09a2cf170)，2026-12-03；HEAD 2026-12-18 | BSD-3-Clause，近期更新 | C/C++ 地圖、視野與路徑協助函式 | 對宿主、依賴與發行版相容需獨立核對。Git 倉庫有編譯／測試腳本，實際網路與建置未測；**REFERENCE**，實查 tag/LICENSE；執行 NOT RUN。 |
| [inkle/ink v1.2.1](https://github.com/inkle/ink/tree/35c63e52f1d36060930dc7ed3cfba38ea224b528)，2026-05-05；HEAD 2026-11-16 | MIT，未封存、近期更新 | C# runtime/compiler，對話／選擇／故事狀態序列化，宿主版本另查 | 需要 .NET／引擎 adapter，例如 Unity 整合另有版本；CLI/runtime 可執行，網路與相容性未驗證，不安裝。**REFERENCE**，已查 release、Runtime 文件；執行 NOT RUN。 |
| [Yarn Spinner Core v3.3.0](https://github.com/YarnSpinnerTool/YarnSpinner/tree/a90ebe4d921d803f7746ca2aeccce2453e2a66ba)，2026-11-17；HEAD 2026-12-23 | MIT、未封存、近期更新 | C# 語法、編譯器與宿主協作；已查 README 的 Unity package 資訊，Godot 或其他橋接未驗證 | 可選 compiler/plugin、套件之引擎版本和權限需獨立確認；不要假設付費商城是必要選項或自動購買。**REFERENCE**；實查 release、README；建置與宿主 NOT RUN。 |
| [OpenSpiel v2.0.2](https://github.com/google-deepmind/open_spiel/tree/d7c4fc2dac825cb34b50131042a151b43c12edc5)，2026-08-12；HEAD 2026-11-13 | Apache-2.0、未封存 | C++ / Python 遊戲狀態和研究環境、固定對局策略實驗參考 | 安裝原生依賴與工具鏈、環境／網路未驗證；**REJECT** 作為本庫依賴（過度重型），**REFERENCE** 作為實驗接口思路；已查 release、README，執行 NOT RUN。 |

每個 repo 的外部腳本存在性依所讀目錄/工具鏈文件；本輪未執行任何第三方腳本、MCP、登入、安裝或額外授權，亦不保證上游腳本安全或無網路。完整上游依賴樹不在本庫範圍。各表中版本屬所閱讀的工具或文檔證據，不等於 DeepGame 的引擎實機認證。

## 原作者與官方文件

| 出處 | 版本／用途 | 權限、維護與決策 |
| --- | --- | --- |
| [Hunicke、LeBlanc、Zubek：MDA](https://users.cs.northwestern.edu/~hunicke/pubs/MDA.pdf) | 2004；由期望玩家體驗回推規則與行為，對照概念設計 | 固定歷史作者版；授權未核對，僅引用（**REFERENCE**）；非工具依賴、只讀，不複製。 |
| [Shaker、Togelius、Nelson：PCG in Games](https://www.pcgbook.com/) | 作者最終稿 2016；第 3 章構造法、第 12 章評估方法 | 靜態作者版；可讀不等於可重新散布。**REFERENCE**；無安裝，技能自行撰寫。 |
| [Epic Gameplay Effects 文件](https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-effects-for-the-gameplay-ability-system-in-unreal-engine) | UE 5.9 文件，Duration／Modifiers／Stacking 原生能力 | 滾動文件依引擎版本，當前可讀，未執行 Unreal；文件內容不再散布。**REFERENCE**；上游插件需要現有引擎／授權，本庫無依賴。 |
| [Godot NavigationAgent 4.4 台灣中文](https://docs.godotengine.org/zh-tw/4.4/tutorials/navigation/navigation_using_navigationagents.html) | 4.4 指南，map 同步、走下一點、水平方向避讓與導航分責 | 歷史 4.4 文件不是最新 4.x；其他版本查對應版。**REFERENCE**；只讀資料，授權不外推至任何 asset。 |
| [Mark／Dill Utility Theory](https://www.gdcvault.com/play/1012410/Improving-AI-Decision-Modeling-Through)、[Orkin GOAP](https://gdcvault.com/play/1013459/Three-States-and-a-Plan) | GDC 2010／2006 原作者演講；utility 打分與有限規劃模型 | 固定歷史方法，不是效能驗證；授權未核對、僅引連結。**REFERENCE**，無權限／MCP。 |
| [Booth：Left 4 Dead 的 AI 系統](https://cdn.fastly.steamstatic.com/apps/valve/2009/ai_systems_of_l4d_mike_booth.pdf) | Valve 2009；將遭遇節奏與當前 NPC 決策分離 | 固定歷史個案；**REFERENCE**；不引用素材或應用至真實行動。 |
| [Machinations 官方 Framework Basics](https://machinations.io/docs/framework-basics)、[Slay the Spire 開發者 GDC 演講](https://www.gdcvault.com/play/1025731) | 滾動文件無固定 release；2019 個案。資源流與以數據驗證平衡 | **REFERENCE**；不網路安裝、連線 Machinations、不取得遊戲數據或把付費工具視為必要。 |
| [NIST 7.2.4.1 proportion confidence intervals](https://itl.nist.gov/div898/handbook/prc/section2/prc241.htm) | 章節固定網址；Wilson 區間，未見文字版數 | **REFERENCE**；讀概念，公式獨立實作；無套件依賴或上網。 |
| [Microsoft Xbox Accessibility Guidelines](https://learn.microsoft.com/gaming/accessibility/guidelines) | 滾動 XAG；107 Input、108 Difficulty，無法由文檔認證實機 | **REFERENCE**；文件頁面未確定可重散布，僅引連結，無服務依賴；進階測試還需實際裝置及目標使用者。 |

## 產出取捨

- 八個可以獨立安裝的技能。合併 GDD／原型／範圍成概念；能力／Buff／卡牌結算成戰鬥；裝備與物品交易成背包；經濟及成長併入數值；分支對話與時鐘、記憶共用任務狀態契約。降低 selector 與上下文重複，不影響指標、參考資料及驗收細節。
- 拒絕任何把「完成一個遊戲」當成自動取得不限輪次開發授權的上游規則，拒絕另一套通用 AI、對話 schema 或套件安裝器；採用專案既有 runtime 優先。
- 此次可執行工作僅為原創合成測試。原生 Unity／Unreal／Godot 場景、真實連線、平台實機、第三方工具、真人試玩及完整體驗：NOT RUN。以上均為普通遊戲技術，不導向真實暴力或安全繞過。
