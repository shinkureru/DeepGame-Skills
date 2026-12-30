---
name: game-rendering-feedback
description: "Design and validate rendering feedback for games: shader and lighting changes, VFX, camera, hit stop, screen shake, and game feel. Use for clear cues and measured presentation budgets without moving gameplay authority into graphics."
---

# 渲染、鏡頭與操作回饋

## 適用與前置

適合 Shader、PBR 光照、後處理、粒子、相機與 hit feedback。若需求是數值傷害或通用框架效能，交相應技能；不為一個效果重建 renderer。先辨認 renderer／shader 版本、runtime color space、相機座標、以前的 motion setting、效能預算和關鍵資訊。

## 執行流程

1. 把「命中」「受傷」「閃避」等 cue 對照遊戲事件、感知線索、優先序與持續時間。聲、光、動畫都可做線索，但不可讓辨識只依賴顏色、flash、聲音或裝置震動其中之一。禁用效果後仍可玩。
2. 確定 time domain：simulation、呈現、UI／音訊時鐘分開。Hit stop 影響誰和多久必須明寫；預設不封鎖輸入緩衝、UI 或權威網路 tick。若要凍結單機 simulation，明確凍結規則並測時間恢復、掉幀及取消。
3. 對 camera 建立 composition、dead zone／lookahead、bounds、轉向與 reduced motion 設定；screen shake 疊在基準 camera transform 掃描範圍，不能累加漂移。同一事件給一次振幅，限制同時 shake 數；提供降低或關閉。
4. 採最少有效效果，固定粒子上限／生命週期、offscreen 剔除、shader variant 與 shader fallback。檢查 color space、alpha blend、透明排序、depth、overdraw、texture/RT allocations，再考慮額外全螢幕後處理。若沒有 GPU trace，不能確診 GPU bottleneck。
5. 在同一可重播片段比較前後，分別記輸入提示延遲、frame budget、視覺清晰、渲染效果強弱和 off/on。目標平台只測代表基準與低特效路徑；背景／離場取消 tween、listener 和非必要 loop。

## 戰鬥特效拆層

先畫預警範圍，再畫命中瞬間，殘留火花最後加。保持預警封閉輪廓與現有有效區一致，短亮點落在接觸處，餘煙避開下一次提示。以同一幀疊兩次敵方預警與一次玩家連擊，逐層關閉找出遮蔽來源。

先削減裝飾粒子和尾跡，再降低次要光暈。減少動態模式保留靜態邊線、方向和狀態符號。逐層錄下可見時間、峰值粒子、畫面覆蓋、低特效與完整版本的判讀差異。

## 驗證與完成

保存固定場景 capture、效果 off/on／reduced-motion、相機極限與多 cue 重疊。連續轉場無永久資源成長，動態效果不改 gameplay 結果，最弱目標機預算明確；沒設備要列 NOT RUN。需要 frame budget 與引擎對照讀 [回饋與效能](references/feedback-capture.md)。
