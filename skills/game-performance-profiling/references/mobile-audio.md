# 手機音訊與場景效能檢查

1. 固定一段場景切換與輸入序列，先輸入誘發音訊後才量測；冷/暖啟動分開。每條件至少跑三輪，按裝置實況調整窗口與預算；收集 P50/P95 毫秒與長影格、配置/繪製、AudioContext/graph/node/listener/RAF 的開始與卸載後數量。
2. 以相同畫質比較有聲/靜音；再對照 scheduler 與 audio graph 是否運作，而不是把靜音等同停止工作。分別驗證只改音量、停聲源或 graph teardown。Context 依真實瀏覽器允許的使用者操作啟動/恢復；按擁有權釋放 context，不在共享場景任意關閉。
3. 重複執行進入→背景→前景→退出。維持 pause/resume 對稱；移除 observer/event listener/RAF，停止動態音源或 worker，釋放有所有權的 GPU 資源。將音訊和 render 的回歸拆開。
4. Chrome [Runtime performance](https://developer.chrome.com/docs/devtools/performance) / [React Profiler](https://react.dev/reference/react/Profiler) / WebKit [Timelines](https://webkit.org/web-inspector/timelines-tab/) 可用於本機分層證據；[實體 iOS 檢查](https://developer.apple.com/documentation/safari-developer-tools/inspecting-ios) 需與相容 Mac 配對。資料來源 [Web Audio API](https://www.w3.org/TR/webaudio/) 不保證任何瀏覽器的每個狀態轉換。
