# 按需求查引擎，不作星數排行

這是 2026-12-29 查閱的決策參考，非引擎支援或裝置驗收保證。現有專案先用鎖定版；比較時驗證工具鏈、商用條款、第三方素材、特定平台 SDK、console 開發者資格及最低裝置。版本出處見 完整技能庫的 `research/engine-architecture/sources.md`（本技能可獨立使用）。

| 技術 | 何時列入候選 | 優先驗證 |
| --- | --- | --- |
| React／Vite／TypeScript | 瀏覽器以介面和純規則為主，如卡牌／管理 | 規則與 UI 分層、輸入、生命週期；不是遊戲引擎 |
| Phaser | 瀏覽器 2D 場景、sprite、常見碰撞與相機 | v3／v4 API 與外掛；觸控、音軌、匯出路徑 |
| PixiJS | 瀏覽器 2D 高控制的渲染，不需內建玩法 | 需自備規則、碰撞、輸入架構；WebGL／WebGPU |
| Three.js／R3F | 瀏覽器 3D；已有 React 且需宣告式場景選 R3F 作候選 | glTF、後端、材質、低階裝置；R3F 需 React／Three 配對 |
| Babylon.js | Web 3D，希望使用較完整的渲染、場景和工具套件 | Tree shaking、載入、WebGL fallback、服務條款另查 |
| PlayCanvas | Web 3D，團隊需要視覺編輯或選用開源 runtime | runtime MIT；雲端 editor／帳號、資料和方案另查 |
| Godot | 需要完整編輯器、2D／3D，重視 MIT 與本地工具 | Godot 主版、GDScript／.NET、渲染後端與相符 export templates |
| Unity | 團隊 Win／C#、視覺工具和現有套件管線已成熟 | 版本／模組、Editor 方案、資產授權，勿當成開源 |
| Unreal | 大型 3D、C++／Blueprint、需要 Epic 生態或既有管線 | Editor／build 成本、目標效能、EULA、合適授權與 SDK |
| Bevy | Rust 團隊、需要 ECS 模型與可組合 schedule | 早期版本的 API／外掛遷移、渲染目標與工具鏈 |
| Defold | 喜歡 Lua、輕量工具、主要是 2D | 自訂引擎授權、native extension 與雲端 build 資料流 |
| Cocos Creator | TypeScript／C++ 的 2D／3D 與既有 Cocos 工具鏈 | Engine 與 Editor／服務的授權不同；目標匯出 |
| GameMaker | 偏向可視化內容、GML 及 2D 高迭代 | LTS／runtime 配對、商用授權與 console 存取 |
| MonoGame | C#、程式為主且已有 XNA 習慣／資產 | MGCB pipeline、平台 backend；非通用視覺 Editor |
| libGDX | Java 或 JVM 團隊要偏程式導向跨平台 | Gradle／Java、各 backend、實際裝置；一般專案不隱含 Web |
| LÖVE | Lua 的輕量 2D 原型或自建工具 | Windows／macOS／Linux 等目標別驗證；非官方瀏覽器打包另查 |
| raylib | C／綁定、簡單渲染和自建架構 | C ABI、資源釋放、各綁定的發行兼容 |
| SDL | 要原生視窗、事件、音訊、輸入底層控制 | SDL2／3 差異；需自行提供場景、物理、素材工具 |
| Pygame | Python 教學／低規模桌面原型 | 包裝、效能與 LGPL 義務；不是預設手機／Web 方案 |
| Ren'Py | 視覺小說、對話和分支劇情優先 | 存檔兼容、版權與 LGPL 散布要求、實機匯出 |
| Roblox Studio | 明確要 Roblox 發行、生態和服務 | 綁定平台、Luau 客戶／伺服器模型、多端 Studio 測試、服務條款 |
| WebGL／WebGPU／WebAssembly | 確實需要底層圖形或計算控制，非從零搭引擎預設 | API 不是運行框架、WebGPU device loss／fallback、Wasm 不自動加速、跨瀏覽器能力與 Worker 開銷 |

建議比較最接近的兩個候選，按同一小場景、輸入、輸出格式與硬體量測。選擇分數僅比較當前需求；不能推定各引擎的一般優劣。
