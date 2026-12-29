# 引擎、架構與上游技能研究

查閱日：2026-12-29（日期以當次查詢）。方法：GitHub repo metadata、releases/latest 或 default branch commit、已固定 tree、實際 LICENSE 與代表性 SKILL.md；技術語意用官方文件校對。這是讀取與原創規範撰寫，不是上游安裝或整庫審計。沒有執行第三方候選腳本、安裝工具、啟用 MCP、上傳專案資料或 vendoring；本機引擎只查已存在的版本。

## 採用判定

- **ADOPT**：[Agent Skills Specification](https://agentskills.io/specification) 的可攜式目錄、`name`／`description`、按需參考。規格頁是持續更新文件，未固定 release 時不假裝有 commit；本庫加上較窄的文件大小與權限規範。
- **ADAPT**：正式文件所說明的單時鐘、生命週期與負載驗證概念，轉為原創、跨引擎流程。沒有保留上游文字、程式或資產。架構模式參照 [Game Programming Patterns（作者 repo）](https://github.com/munificent/game-programming-patterns/commit/898b1f2e1818c80d7eed5eba98e9903ec13b7771)、[Fix Your Timestep](https://gafferongames.com/post/fix_your_timestep/)、[Snapshot Interpolation](https://new.gafferongames.com/post/snapshot_interpolation/)（文章站內容 repo [a9229b8](https://github.com/mas-bandwidth/gafferongames/commit/a9229b87b61b9250875b79766efceeff143a2ca9)）及 [Box2D 模擬文件](https://box2d.org/documentation/md_simulation.html)（[v3.2.0 MIT](https://github.com/erincatto/box2d/releases/tag/v3.2.0)）。Nystrom 的正文與程式條款分開且作者說明不積極維護該 repo，僅引用；文章與版本的精確對照未驗證。
- **REFERENCE**：下列引擎（作選擇及工作流程參照）與候選技能（作取捨參照）。上游原始檔、文字與腳本均未納入本庫。
- **REJECT**：未審核的直接安裝與自動執行路徑（含來源 README 的 npx 命令和 Editor eval）；不直接複製 Unity 參考源、Companion License 內容，或再分發 Unreal／商業工具。拒絕的是整批安裝方式，不是來源不存在。
- **UNVERIFIED**：標記未知的 Runtime／裝置、特定外掛小版本、console SDK、WebGPU/GPU 性能、商業方案和跨工具自動載入。不把 release tag 或 metadata 當兼容矩陣。

## 引擎與框架

維護欄為 repo 提供的最後推送日期，不推論 SLA、審閱品質或特定分支修復。可執行引擎、工具鏈和編譯腳本均屬外部依賴；未執行。僅本庫參考文件不需 CLI、MCP、網路或權限；若實作特定引擎，其專案與 CLI 需求見右欄、安裝權限另行確認。GitHub license metadata 與檔案有差異時以具體 LICENSE 和範圍為準。

| 專案 | 觀察到的 release／pin | 授權範圍 | 最後推送 UTC | 適用、價值及限制 |
| --- | --- | --- | --- | --- |
| Godot | [4.8-stable](https://github.com/godotengine/godot/releases/tag/4.8-stable) | MIT | 2026-12-27 | GDScript／.NET；編輯器與 CLI、匹配 templates。場景與固定物理流程；HTML／native 匯出各自驗證。 |
| Unity | [0b5e4793185fd48e2c5971e0975df8005981fd96](https://github.com/Unity-Technologies/UnityCsReference/commit/0b5e4793185fd48e2c5971e0975df8005981fd96) | Unity Reference Only License | 2026-12-17 | 可讀 C# 參考，但 pinned README 為 7000.0.0b2；不是 Unity 6.7 LTS API 保證，不可改作／散布。 |
| Phaser | [v4.3.0](https://github.com/phaserjs/phaser/releases/tag/v4.3.0) | MIT | 2026-12-10 | 2D Web scene、輸入、物理。需已安裝相符 JS 套件與瀏覽器；v3／v4 API／插件不同。 |
| PixiJS | [v8.24.0](https://github.com/pixijs/pixijs/releases/tag/v8.24.0) | MIT | 2026-12-23 | JS 2D renderer；需相符瀏覽器／GPU。v8 初始化、ticker 與 GPU 資源需管理，無內建玩法架構。 |
| Three.js | [r188](https://github.com/mrdoob/three.js/releases/tag/r188) | MIT | 2026-12-29 | Web 3D renderer；需 JS runtime／瀏覽器和相符 GPU，載入與 disposal 需實測。 |
| React Three Fiber | [v9.8.2](https://github.com/pmndrs/react-three-fiber/releases/tag/v9.8.2) | MIT | 2026-12-08 | React renderer，需要相符 React 與 Three；不可照搬 vanilla render loop。 |
| Bevy | [v0.20.1](https://github.com/bevyengine/bevy/releases/tag/v0.20.1) | MIT OR Apache-2.0 | 2026-12-29 | Rust、Cargo、外掛及 native／Wasm toolchain；固定更新與 ECS 資料所有權，API 隨 minor 改。 |
| Babylon.js | [9.40.0](https://github.com/BabylonJS/Babylon.js/releases/tag/9.40.0) | Apache-2.0 | 2026-12-29 | Web 3D engine 程式化與工具選項，資源與 WebGL／WebGPU 後端分別驗證。 |
| PlayCanvas | [v2.25.0](https://github.com/playcanvas/engine/releases/tag/v2.25.0) | MIT | 2026-12-25 | Web 3D runtime；開源 runtime 不涵蓋編輯器方案、雲端帳號／資料權限。 |
| Defold | [1.14.2](https://github.com/defold/defold/releases/tag/1.14.2) | Defold License | 2026-12-29 | 官方說明允許製作遊戲，商業化引擎本身／衍生引擎定義有額外限制。Native extension 可能使用 build server；不上傳。 |
| Cocos | [3.8.8](https://github.com/cocos/cocos-engine/releases/tag/3.8.8) | MIT（引擎原始碼） | 2026-12-17 | 以 3.8.8 標籤 LICENSE.md 核對，Editor／平台與任務服務條款另外查；分開 release 與 3.8.9 預設分支。 |
| MonoGame | [v3.8.6.1](https://github.com/MonoGame/MonoGame/releases/tag/v3.8.6.1) | Ms-PL 與第三方例外 | 2026-12-28 | C#／.NET 及 MGCB pipeline，backend 與平台 SDK 各驗；官方 README 與 LICENSE.txt 區分例外。 |
| libGDX | [1.14.2](https://github.com/libgdx/libgdx/releases/tag/1.14.2) | Apache-2.0 | 2026-12-29 | JVM／Gradle；先檢查各目標 backend、SDK、native／Web 資源限制。 |
| LÖVE | [11.5](https://github.com/love2d/love/releases/tag/11.5) | Zlib 與第三方授權 | 2026-12-26 | Lua 2D；11.5 原始 licensing information 已看，預設分支近期有提交不意味發新版，非官方 Web 方案另查。 |
| raylib | [6.2](https://github.com/raysan5/raylib/releases/tag/6.2) | Zlib | 2026-12-29 | 自有 C 工具鏈／語言綁定，輕量圖形輸入。確定 scene/資源誰管理，結合目標 backend 驗收。 |
| SDL | [release-3.4.22](https://github.com/libsdl-org/SDL/releases/tag/release-3.4.22) | Zlib | 2026-12-29 | 原生 C 視窗、輸入、音訊、圖形底層。SDL2／SDL3 版本和 bindings 分別核對，無通用遊戲架構。 |
| Pygame | [2.6.1](https://github.com/pygame/pygame/releases/tag/2.6.1) | LGPL（release metadata；詳見 docs/LGPL.txt） | 2025-11-01 | Python／SDL，桌面原型，包裝先查條件。近一年無新正式版不等同已停止維護。 |
| Ren'Py | [8.6.2.26112614](https://github.com/renpy/renpy/releases/tag/8.6.2.26112614) | MIT 主體及 LGPL／依賴條款 | 2026-12-29 | Ren'Py SDK／CLI；視覺小說模板，CC0 新專案檔特例不涵蓋隨遊戲打包的引擎。 |
| Vite | [v8.4.6](https://github.com/vitejs/vite/releases/tag/v8.4.6) | MIT | 2026-12-28 | Node／鎖檔 package manager；前端開發建置，不是遊戲引擎。核對 runtime baseline。 |
| TypeScript | [v7.1.2](https://github.com/microsoft/TypeScript/releases/tag/v7.1.2) | Apache-2.0 | 2026-12-28 | JavaScript 型別工具鏈；型別不負責實際存檔資料 runtime 驗證。 |
| wgpu | [v31.0.1](https://github.com/gfx-rs/wgpu/releases/tag/v31.0.1) | MIT OR Apache-2.0 | 2026-12-29 | Rust GPU abstraction，必要語言工具與 backend，沒有遊戲場景／玩法。 |
| WebGL | [2b9666b8a8d14939e0f3133b6b1e74f0e41b8d4b](https://github.com/KhronosGroup/WebGL/commit/2b9666b8a8d14939e0f3133b6b1e74f0e41b8d4b) | MIT（GitHub repo metadata） | 2026-12-23 | 規格與測試來源條款另核，瀏覽器／GPU 實測；不是引擎，不保證平台支援。 |
| WebGPU | [375fd01398683db48c8b2fadab482d0abce0a9d9](https://github.com/gpuweb/gpuweb/commit/375fd01398683db48c8b2fadab482d0abce0a9d9) | W3C 文件、GPUWeb BSD-3-Clause 軟體 | 2026-12-28 | 官方規格與實作落差；feature detection、device loss 與後備 renderer，不能拿規格當裝置實測。 |
| WebAssembly | [7296ef2a49f97948933a429d754ef3beb4a132ac](https://github.com/WebAssembly/spec/commit/7296ef2a49f97948933a429d754ef3beb4a132ac) | 目錄別 W3C、Apache-2.0、CC0 或 CC BY 4.0 | 2026-12-21 | 規格／測試，不自帶遊戲迴圈；配瀏覽器或 runtime 與工具鏈，驗證 memory／Worker 的邊界開銷。 |
| React | [19.3.1](https://github.com/react/react/releases/tag/v19.3.1)，[19.3 文件](https://react.dev/versions) | MIT（pin LICENSE） | 文件／release 可查 | React hooks 的外部系統與清理；不是遊戲迴圈，需匹配 React DOM／R3F。 |
| Unity Editor | [6.7 LTS 發行](https://unity.com/blog/unity-6.7-lts-is-now-available) | Unity 商業 Editor 條款；非參考 repo 授權 | 具官方支持週期 | Editor、平台 modules、帳號／授權可能必要。現有 6.x 專案應查精確 patch、Package Lock，不自動升級。 |
| Unreal Engine | [5.9 發行](https://www.unrealengine.com/news/unreal-engine-5-9-is-now-available) | [Epic EULA](https://www.unrealengine.com/en-US/eula/unreal) | 官方 release 可查，repo 未驗證 | EpicGames/UnrealEngine API 對本連線回 404，不能推論 repo 不存在。按官方 5.9 文件參考；Editor、build 與二機未跑。 |
| GameMaker | [官方 LTS 下載與發行途徑](https://gamemaker.io/en/download)；精確 build 未核定 | 依用途及平台取相符授權 | 官方維持 LTS、月版和 beta 路線 | GML／Editor；商用和 console 需查權限或費用，不自行購買。 |
| Roblox Studio | [官方 Studio setup](https://create.roblox.com/docs/studio/setup)，由平台持續更新；未固定 build | 平台專有工具及服務條款 | 官方文件可查 | Luau 與 client／server 測試；需要 Studio 與平台能力，未登入、安裝或上傳。 |

## 候選技能固定證據

以下均 **REFERENCE**。pin 包含具體 LICENSE 與選讀入口。腳本／外部網路／MCP 的整庫審查與行為驗證 **NOT RUN**；查閱不等於執行授權。沒有上游內容重散布，若後續改用直接採用須對具體來源做安全審查、授權核對並保存必要 notices。

| 來源與證據 | 讀取基準與最後 commit UTC | LICENSE | 掃描範圍／執行面 | 參考價值及不直接採用原因 |
| --- | --- | --- | --- | --- |
| [Unity-Technologies/skills](https://github.com/Unity-Technologies/skills/commit/e1193de643289528359b5a59369f51e9ec9e2db5) | `e1193de643289528359b5a59369f51e9ec9e2db5` (2026-12-18) | Unity Companion License | 39 個 SKILL.md；有腳本或可執行語言檔；完整安全審核 NOT RUN | 讀 create-2d-physics：按版本分辨物理系統是有用思路；依 unity CLI／Editor bridge、可執行 eval／安裝依賴。專用授權、執行面與宿主權限不相容，拒絕整批導入。 |
| [pbzona/godot-skills](https://github.com/pbzona/godot-skills/commit/0ad8f3c58d54580a57a1a6de3cd345a1d9376e3d) | `0ad8f3c58d54580a57a1a6de3cd345a1d9376e3d` (2026-07-21) | MIT | 15 個 SKILL.md；樹未見抽樣列出的可執行副檔名；正文指令仍不可信 | 讀 godot-game-architecture：Godot 4.x 場景、資料持有者、AutoLoad 與存檔範圍清楚；內容為參考，不保證所有 4.x 小版本 API 共用。 |
| [quodsoler/unreal-engine-skills](https://github.com/quodsoler/unreal-engine-skills/commit/f3742d7b688690810df369802b90430324e380b9) | `f3742d7b688690810df369802b90430324e380b9` (2026-09-28) | MIT | 31 個 SKILL.md；樹未見抽樣列出的可執行副檔名；正文指令仍不可信 | 讀 ue-gameplay-framework：明確寫 UE 5.8，不能當 UE 5.9 驗證。引擎 Runtime 和 headers 未取得，Editor 也未運行。 |
| [cesartevisual/threejs-skills](https://github.com/cesartevisual/threejs-skills/commit/5cfa51613fe0182dcca3a9369eb87ea51c4918a0) | `5cfa51613fe0182dcca3a9369eb87ea51c4918a0` (2026-12-23) | MIT | 26 個 SKILL.md；有腳本或可執行語言檔；完整安全審核 NOT RUN | 讀 threejs-game：固定 tick、畫面插值和暫停的切分可參考。按 lockfile 驗證 Three／R3F，CI 驗證器不是實機證據。 |
| [ThiagoFdaSLopes/game-dev-skills](https://github.com/ThiagoFdaSLopes/game-dev-skills/commit/0b57f930cee5fcb5fb4b3f90cf6e41b180e43445) | `0b57f930cee5fcb5fb4b3f90cf6e41b180e43445` (2026-10-19) | MIT | 7 個 SKILL.md；有腳本或可執行語言檔；完整安全審核 NOT RUN | 讀 game-implement：按垂直切片和可觀察證據推進；依自有 project profile／多份參考，非一次讀完整套。 |
| [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/commit/07bce98d05ba2a91b191a1e5fc543d9ea53dc6d1) | `07bce98d05ba2a91b191a1e5fc543d9ea53dc6d1` (2026-12-27) | Apache-2.0 | 83 個 SKILL.md；有腳本或可執行語言檔；完整安全審核 NOT RUN | 讀 router：工作意圖優先及保留既有引擎可參考。廣泛涵蓋多引擎，但包含 scripts、資產與 Roblox MCP 參考；不將上游路由與本庫混裝。 |
| [agioracle/web-game-development-skills](https://github.com/agioracle/web-game-development-skills/commit/9dd0ca6607308e128f0d3d679a7dc9595e8f5035) | `9dd0ca6607308e128f0d3d679a7dc9595e8f5035` (2026-05-30) | MIT | 1 個 SKILL.md；有腳本或可執行語言檔；完整安全審核 NOT RUN | 讀 web-game-development：Phaser 和 Three/R3F 工作流清楚，但強烈偏 Web，不能當成泛引擎預設；圖像加工 Python 腳本未審查／執行。 |

## 版本文件與驗證邊界

- [Godot 固定時間／閒置處理](https://docs.godotengine.org/en/4.8/tutorials/scripting/idle_and_physics_processing.html)、[CLI](https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html)。研究階段本機 `godot --version` 實得 4.8.stable.official.6b1d9928d；不能由版本輸出推論本機 Vulkan、打包或裝置驗收。整合後看 Scenario D 的真實 headless 證據。
- [Unity 6000.0 Editor execution order](https://docs.unity3d.com/6000.0/Documentation/Manual/execution-order.html)、[Epic 5.9 Gameplay Framework](https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-framework-in-unreal-engine)、[Roblox RunService](https://create.roblox.com/docs/reference/engine/classes/RunService)。三者生命週期、事件／物理階段與複寫命名不共用。
- [Phaser Scenes](https://docs.phaser.io/phaser/concepts/scenes)、[PixiJS v8 Application](https://pixijs.com/8.x/guides/components/application)、[Three.js disposal](https://threejs.org/manual/pages/how-to-dispose-of-objects.html)、[R3F pitfalls](https://r3f.docs.pmnd.rs/advanced/pitfalls)、[Bevy 0.20.1 fixed timestep example](https://docs.rs/crate/bevy/0.20.1/source/examples/ecs/fixed_timestep.rs)。以鎖檔配對為準；研究階段未運行瀏覽器／硬體的 renderer。
- [Defold License](https://defold.com/license/)、[Ren’Py License](https://renpy.org/doc/html/license.html)、[LÖVE License](https://github.com/love2d/love/blob/11.5/license.txt)、[Cocos Engine License](https://github.com/cocos/cocos-engine/blob/3.8.8/LICENSE.md)、[MonoGame LICENSE](https://github.com/MonoGame/MonoGame/blob/develop/LICENSE.txt)、[WebAssembly scope license](https://github.com/WebAssembly/spec/blob/7296ef2a49f97948933a429d754ef3beb4a132ac/LICENSE)。授權比對用於內部取捨，不保證任何商業發行情境。
- 其他候選和跨代理權限、整合、安裝相容性由對應代理的報告查閱；未借用此報告替其他代理背書。
