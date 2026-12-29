---
name: game-mobile-optimization
description: "Diagnose mobile game presentation performance, including audio-on stutter, duplicate AudioContexts, render or animation leaks, iOS Safari interruptions, high DPR, and GPU resource growth. Use for controlled device profiling and regression evidence."
---

# 行動遊戲呈現效能排查

## 適用與前置

適用音訊開啟才掉幀、背景恢復卡頓、DPR 太高、動畫／renderer／GPU 資源成長。通用 profiling 方法由 QA 規範負責，這裡專注行動裝置呈現。先寫問題、目標機型／OS／瀏覽器或 renderer、refresh rate、場景、音訊設定與「正常」初始條件。同一素材版本及遊戲玩法，不先優化。

## 執行流程

1. 建立 repeatable trace：同場景、seed、輸入 replay、鏡頭、測試長度、暖機、裝置電量／溫度、前背景狀態、解析度／DPR。先 baseline 再改；設備熱條件差很多時緩和後重測，不靠平均 FPS 遮住掉幀。
2. 一次只改一個因素：完全未建 audio graph、建 graph 無播放、播放但 gain=0、真實播放；再分首解碼／暖機、單音／同時多音。另做動畫取消、DPR 或後處理單項 A/B。分別記 p50/p95/p99 frame time、有效 sample count、dropped frames、主執行緒或 GPU 事件、context count、voice count。
3. 用 CPU／GPU 對照定位。CPU 看 long task、decode、GC、JS framework renders、style/layout；GPU 查 overdraw、shadow、RT、shader compile、draw calls 與 upload。音訊「看起來卡」不等於 mixer 或 GPU 有病，顯示資料請註明有或沒有設備 trace。
4. 檢查 10 次進入／離開：RAF／ticker 數、有主控 listener、resize observer、timer、pending load、mixer/context/voice、GPU geometry/texture/render-target counts。合理快取可能不回零，但不能每輪攀升；關閉後沒有前一代 callback 寫回視圖。快速背景→回前景、切換手機橫豎、靜音→解鎖、暫停→恢復分開測。
5. 對實證原因做最小修正，如重用 context、限流 voice、停止此場景擁有的 RAF／ticker callback（不停止共享 scheduler）、memo 只有量測證明重算、提高可見性策略或降低高 DPR。使用 ABBA 或其他明確順序，記錄有解釋的變異；測最差裝置和功能不退化。

## 驗證與完成

保存實際裝置／OS／版本、固定場景、矩陣、raw trace 或摘要、變更前後 p95／p99、drop 與資源基準、視覺與音訊驗收。60 Hz 的幀間隔約 16.7 ms，不是所有目標機預算；真機無法跑、GPU 資料缺或音訊驅動不能量測，逐項標 NOT RUN。讀 [合成情境與判讀](references/repro-matrix.md) 取得測法。
