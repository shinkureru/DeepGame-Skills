# 合成情境 E：手機開啟音訊後畫面卡頓

目標是證明能定位元件，不是憑「音訊開啟」猜結論。使用合成場景一個行走角色、固定 sprite／viewport、原創短測試音、不連網。每組先暖機，然後記 30 秒固定輸入，實作數字為範例，按目標調整。初始化／首音另建冷啟動 trace，不和 steady state 平均。

| Run | 變因 | 記錄／判讀 |
|---|---|---|
| A0 | 音訊模組關閉，不建立 context | 比較實際 route；作無音訊 baseline。 |
| A1 | 同一既有 graph，零 active voice | 與 A0 差異，僅「啟用」路徑，不推定是音訊本身。 |
| A2 | 相同 graph、固定 cue 重播、gain=0 | 與 A1 分離 scheduling／decode／graph 工作；靜音不保證 CPU 不跑。 |
| A3 | 與 A2 同 cue、同 mixer，正常音量 | 實際聲音驗收，與 A2 比較使用相同流程。 |
| R1 | 能復現的音訊設定，只禁用非必要動畫 | 保留 simulation／素材，量 JS／RAF、observer 與 render 排程。 |
| R2 | 回原動畫，只降低 render DPR/scale | 比較畫素改變／GPU 相關負擔，不能僅憑相關性確認 GPU。 |
| L1 | Exit→Enter ×10；有／無背景中斷分組 | 比較每輪 context、voice、listeners/RAF、renderer memory，檢查是否累增與 late callbacks。 |

- 可執行驗證要以相同 user entry point；合成 AudioContext mock 僅能測流程或計數，不能量真正音效延遲／耗電／GPU。最小輸出：commit、機型／OS、刷新率、裝置熱狀態、資源基準、sample count、p50/p95/p99（寫明算法）、drops、trace 來源及獨立診斷。
- Web：Chrome DevTools Performance、Safari Web Inspector Timelines。在 macOS Safari Developer Tools 連實體 iPhone 按官方指南。沒有實體 iOS，Playwright/WebKit/桌面代跑必須標註不是 iPhone。
- 原生：Unity Profiler Audio／Rendering／Memory、Godot built-in Monitors／Profiler、Unreal Insights 或 Apple Metal。只有支援平台才用 RenderDoc。instrumentation 也有 overhead，對照至少一次同樣關閉 profiler 的 FPS/行為。
- 比較最後 3 次之最大 active contexts 和 listener 含量，若每次新增並且回不到合理基準，再拆 ownership。不用「掃掉所有 EventListener」破壞其他 scene；以正確解除已配對 listener／事件處理器為準。

來源：[Chrome Performance reference](https://developer.chrome.com/docs/devtools/performance/reference) · [WebKit Timelines](https://webkit.org/web-inspector/timelines-tab/) · [Apple iOS inspection](https://developer.apple.com/documentation/safari-developer-tools/inspecting-ios) · [Apple Metal 分析](https://developer.apple.com/documentation/xcode/analyzing-the-performance-of-your-metal-app/) · [Unity Audio Profiler 6000.0](https://docs.unity.com/en-us/engine/6000.0/manual/audio/profiler)。
