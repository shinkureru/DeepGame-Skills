# React Three Fiber 宿主差異

- 先核對 React、R3F、Three 的鎖定配對及當前文件的 hooks。不要用其他 major 的 WebGPU 初始化範例。
- Canvas 管 render loop；場景內以 `useFrame` 更新自有 ref，避免逐幀 React state。若使用 `frameloop="demand"`，按需 invalidation；驗證拖曳與停止後 scheduler 行為。
- 用 JSX 建立的物件與外部 cache／`primitive` 的釋放責任不一定相同；查該版本 renderer 的 disposal 規則。只有由外部 owner 管理時才停用自動釋放。同步給兩個消費者的模型／材質，不可在第一個消費者卸載時就破壞。
- 驗證路由切換及 Strict Mode 重掛、兩個共享資源消費者分別退出、載入錯誤／錯過切換世代。量 canvas／listener 數、渲染後端與再次載入狀況。

來源：[R3F Pitfalls](https://r3f.docs.pmnd.rs/advanced/pitfalls)、[R3F Hooks](https://r3f.docs.pmnd.rs/api/hooks)、[On-demand rendering](https://r3f.docs.pmnd.rs/advanced/scaling-performance#on-demand-rendering)；實際裝置相容性須按專案重測。
