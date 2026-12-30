---
name: game-animation-pipeline
description: "Implement and verify game animation states, blend transitions, frame events, cancel windows, root motion, retargeting, or IK. Use when animation playback, pose, timing, or rig import affects gameplay or presentation."
---

# 遊戲動畫管線

## 適用與前置

適用於逐幀或骨架動畫狀態、混合、取消、事件、動捕重定位、IK/FK 及 Root Motion。先鎖定引擎、匯入工具、角色骨架與 locomotion owner。不以重寫戰鬥規則或全局架構解決表現問題。

## 執行流程

1. **定狀態圖與合約。** 列 state／clip ID、循環、進入／退出訊號、blend 時間、優先權、取消窗口、超時與 fallback。標清 tick 與秒／毫秒；Attack／Hit／KO 優先權要明確，缺 clip 仍可完成玩法。
2. **定權威。** 優先用 simulation tick 處理傷害、消耗及判定；動畫 marker 送聲光。若既有引擎綁定 hit window 至 marker，明確轉成有序、可去重、可重播的 gameplay 事件；測掉幀、快轉、切狀態不漏不重。畫面回呼不可偷改 domain state。
3. **定位移來源。** In-place：movement controller 唯一寫位置，動畫取速度／朝向。Root motion：在選定更新階段擷取位移，由權威移動與碰撞套用；不重複加速度，考慮重定位、replay、多人同步。保留已核准的 movement model。
4. **匯出接觸點。** 對齊 bind pose、骨骼映射、比例、局部旋轉、取樣率；IK/FK 決定執行端解算或烘焙，再驗證足／手接觸幀。動作補幀需畫面比對，不形成新的數值判定。
5. **調度與清理。** 共享 clip 不重複建立；管理每角色 mixer、listener、timer。離場停播放，取消自有 RAF；共用 Ticker 僅移除本 owner callback，最後 owner 才停止排程，並拒絕過期結果，釋放自有引用，不拆共享 clips。測手機背景化、暫停、重入。

## 從待機到收招

以「待機衝斬後跳回原位」為例，先標起勢、蹬地、刀尖接觸、揮過、收刀、後跳頂點與落地。先畫剪影和支撐腳，武器沿握點畫弧。七張中間畫不必等距分配，起勢與落地多留畫，快速掠過時拉開間距。逐幀疊看肩、手腕、刀尖與腳底，再以實際速度播放。後跳另外畫重心轉移，勿把出刀倒放。

拆件時用極端屈肘和跨步測網格擠壓、關節破洞與前後插槽。交付編號、曝光長度、接觸點、循環接縫及無特效回放。若控制器管位移，後跳距離只放入預覽軌，保留遊戲內既定移動。

## 驗證與完成

測 idle→move→attack→cancel／hit，包含掉幀、replay、同 tick 多事件、restart、背景化、無效 clip。保存 hit trace、clip 時間軸／畫面及資源快照。合約正確、位移只由單一來源處理、退場回資源基準才完成。引擎差異讀 [動畫參考](references/engine-notes.md)。
