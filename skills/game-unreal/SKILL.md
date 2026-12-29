---
name: game-unreal
description: "Implement or review Unreal Engine 5 gameplay framework, actors and components, map lifecycle, replication, and editor or packaged checks."
---

# Unreal Engine 5 遊戲實作

## 適用與前置
Unreal Gameplay Framework、Actor／Component、地圖生命週期、Blueprint／C++ 與 replication。先讀 `.uproject`、已驗證 EngineAssociation、模組、插件與目標；工具鏈與授權按版本核對。不轉換引擎專案、不安裝插件。

## 流程
1. 把單地圖規則、共享比賽狀態、玩家資料、Pawn 和跨地圖服務分清。GameMode 決策在伺服器；客戶用可複寫的 GameState／PlayerState 等讀投影。GameInstance 不等於跨機複寫。
2. 一個功能優先放在最窄可用 ActorComponent／Subsystem；沿用已有 Blueprint 或 C++ 邊界，避免為一個按鈕改整個 gameplay framework。新增 tick 需證據，能用事件或有限 timer 就不每幀掃描。
3. 在 BeginPlay／EndPlay 或對應元件生命週期配對註冊及清理 timer、delegate、非同步 handles。測 map travel、destroy 和 PIE stop，不能假設 local player 永遠存在。
4. 如含多人，先驗證誰可發 RPC、誰擁有狀態與何時同步。使用 PIE 的 Server／Client 分工，不把同一視窗的 Standalone 當完整多人測試。打包另需相符 target 和工具鏈，第三方資產授權單獨確認。

## 驗收與停止
記實際 UE 版本、地圖與 Play 模式，跑載入、互動、travel／重進及原定客戶數。記 Gameplay 狀態一致與資源清理結果；PIE、packaged、雙機、真實裝置分別報，不可互相代替。

參考：[Gameplay Framework](https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-framework-in-unreal-engine)、[PIE Multiplayer](https://dev.epicgames.com/documentation/unreal-engine/play-in-editor-multiplayer-options-in-unreal-engine?lang=en-US)。
