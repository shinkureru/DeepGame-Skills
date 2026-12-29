---
name: game-bevy
description: "Implement or troubleshoot Bevy schedules, ECS ownership, fixed update, state transitions, and asset lifecycle in Rust games."
---

# Bevy ECS 遊戲實作

## 適用與前置
Bevy Rust 遊戲的 schedule、ECS、世界狀態或輸入與模擬。先確認 Cargo.lock、Rust 工具鏈、Bevy 和外掛版本、native／Wasm 目標。其他 ECS 不能照抄 Bevy API。

## 流程
1. 按 Feature 或 Plugin 界定 Components、Resources、Systems 和 scope 外部服務。ECS 查詢精確表達讀／寫；跨系統先建立實際需要的順序，避免以意外互斥依賴 scheduler 結果。
2. 用該版 `FixedUpdate` 和適合的固定時間來源處理需要固定頻率的模擬。輸入若每 render frame 較早收集，轉成明確 tick／動作隊列；用狀態切換或系統清理管理 entity，渲染插值不寫權威狀態。
3. 查當前 Bevy 版本對 events／messages、deferred 指令、state transition 與 assets 的 API。不要猜命令何時供下個系統可見。外掛不適配時不升整個引擎，先列替代。
4. 與 World 一起消失的 entities 和跨場景持久 Resource 分開。資源載入中失敗或切關時，不將過期結果裝回新世界；釋放只釋放自己持有的 handle。

## 驗收與停止
用最小 App／World 固定步進測狀態和同 tick 排序，再按已有 Cargo 離線環境跑鎖定依賴；無依賴支援時標 BLOCKED，不自動 fetch。實際 native／Wasm smoke 和真實 GPU 分開驗證。

參考：[Bevy fixed timestep walkthrough](https://bevy.org/examples/movement/physics-in-fixed-timestep/)、[Bevy 0.20.1 Fixed Example](https://docs.rs/crate/bevy/0.20.1/source/examples/ecs/fixed_timestep.rs)。
