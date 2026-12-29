---
name: game-performance-profiling
description: "Isolate game frame-time, memory leaks, rendering, input, loading, or audio performance regressions with reproducible traces and controlled experiments. Use when FPS drops, stutter, or repeated scene transitions are reported; not to guess optimizations."
---

# 遊戲效能定位

## 適用與排除
有卡頓、掉幀、載入慢、長時間遊玩變慢、切換場景洩漏、開音訊掉 FPS 時使用。針對畫風或音訊設計本身，交對應美術／音訊技能。沒有實際設備時只能定位合成情境，不保證裝置相容。

## 前置
記提交、引擎版本、build mode、畫質、電源與溫度、軟硬體、場景、輸入及量測工具。固定 seed/路徑；預先說明窗口、暖機、指標、重複次數、可接受門檻。不讀真實玩家資料或擅自上傳 trace。

## 執行
1. 錄製同操作 baseline，分開 CPU scripting、React commit、render、GPU、音訊、資源／網路。記 P50/P95 frame time（毫秒）、超過 frame budget 比例、進入／退出後存活計數；平均 FPS 不是尾延遲證據。目標幀預算依平台及需求設定，例如 60 Hz 約 16.7 ms。
2. 一次變一個因子：音訊 on/off、單一 AudioContext 復用、停止動畫／訂閱、關特效、降低渲染比例、停非必要 React 更新；每次對照相同場景，保留畫質、功能與負面結果。
3. 加/減計數器驗證資源生命週期：frame callbacks、事件、工作執行緒、Web Audio contexts／nodes、textures／buffers；多輪重進、失去焦點再回來，並等候明確冷卻條件。單次記憶體數量波動不可當洩漏證明。
4. 對照 trace 驗證根因，再做最小更動。報告變更前後同測試、風險及下一個效能瓶頸；如無改善就保留測試證據，撤回未有價值的更動。
5. Chrome DevTools/React Profiler、Safari Web Inspector、引擎 profiler 的資料分開。桌機 throttling 只模擬部分限制，不把軟體 GPU、emulation 或 mock 當實板效能。除錯 build 的額外開銷要明示。

## 常見錯誤
在不同裝置或畫質做前後比較、盲目降低畫質／音效、用平均 FPS 掩掉尖峰、用 FPS 目測宣稱根因、未區分 CPU 或 GPU 測量、只呼叫資源 dispose 未確認重進時狀態。

## 驗證與停止
根因要由可重播對照和 trace 支持；保留原始結果與限制。無設備標 NOT RUN；可重跑的 synthetic 分層記結果。只做本題最小修正，細節按需讀 [行動裝置與音訊](references/mobile-audio.md)。
