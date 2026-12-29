---
name: game-pixijs
description: "Implement or debug PixiJS applications, scene containers, assets, tickers, and graphics resource lifecycle in web games."
---

# PixiJS 渲染工作流

## 適用與前置
已有 PixiJS 2D renderer，或明確選定 PixiJS 的 Canvas 遊戲。先辨識 v7／v8、渲染後端、應用與 ticker 是否共享。PixiJS 是呈現層，碰撞、規則與存檔另有擁有者。

## 流程
1. v8 跟隨官方非同步 Application 初始化；等 ready 才掛 canvas，若宿主已卸載，立即清理自己建立的 app，不能再掛回舊 DOM。既有 renderer 不建立第二個。
2. 保留一個可追蹤的 ticker callback。確認鎖定版本的 delta 單位和是否用共享 ticker；停止自有 work 不關使用者其他場景的共享 scheduler。
3. 以 Container 管視圖層級，壓低全樹重建。資源以 URL／alias 建立所有權表，先核對共用 texture 是否仍被使用再 unload；不要把清掉 Container 等同釋放共享資源。
4. 只針對量測到的 sprite count、texture 切換或更新熱區調整；勿無條件引入 pooling 或換 WebGPU 來猜測效能。

## 驗收與停止
重掛、換關、取消載入和 resize 各有重現步驟；觀察 ticker／canvas 數回基準、共享資源仍能畫，且無黑畫面或底層錯誤。報同負載下 frame-time p95；WebGL／WebGPU 尚未實測分別標 NOT RUN。

參考：[v8 Application](https://pixijs.com/8.x/guides/components/application)、[Ticker](https://pixijs.com/8.x/guides/components/ticker)、[Garbage Collection](https://pixijs.com/8.x/guides/concepts/garbage-collection)。
