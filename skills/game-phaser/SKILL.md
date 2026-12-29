---
name: game-phaser
description: "Implement or troubleshoot Phaser scenes, Arcade or Matter physics, sprite updates, input, and teardown in an existing Phaser project."
---

# Phaser 遊戲實作

## 適用與前置
Phaser 2D 場景、角色、碰撞、攝影機和重開問題。確認 lockfile 的 Phaser 主版與現有 Arcade／Matter 選擇；不把 v3 插件或 API 直接套 v4。不是 PixiJS、React DOM 或 Three.js 的操作手冊。

## 流程
1. 以已認可的 Scene 邊界切一個可玩的流程。將素材排隊於 preload，按版本 API 在 create 建 objects、輸入與物理；update 不重建 texture、物件或註冊 listener。遊戲共享快取不要每個場景都刪。
2. 讓現有 physics step 管速度、碰撞和接觸。原型選簡單碰撞體；更複雜剛體才比較 Matter，勿混用任一引擎的 body／單位。渲染尺寸變更不要暗中改命中範圍。
3. 區分可重新啟動場景的 shutdown 與最終 destroy；個別解除全域 event bus、window listener、定時器、spawn 工作和自身音源。場景暫停不一定會暫停共享服務。
4. 手機及瀏覽器首次音訊由明確玩家手勢啟用；切回頁籤要先測時鐘和輸入，不繞過宿主限制。

## 驗收與停止
跑一次開始→移動→攻擊／碰撞→重開，連跑 10 次核對事件只觸發一次、scene 訂閱回基準；畫面尺寸小／大各試一次。目標機與引擎未實跑標 NOT RUN，不用模擬 EventEmitter 代替場景。
 
參考：[Phaser Scenes](https://docs.phaser.io/phaser/concepts/scenes)；API 文件版本跟鎖檔一致。
