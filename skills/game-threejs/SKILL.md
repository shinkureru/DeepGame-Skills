---
name: game-threejs
description: "Develop or troubleshoot Three.js or React Three Fiber scenes, glTF loading, rendering loops, and GPU resource disposal."
---

# Three.js／React Three Fiber

## 適用與前置
3D Web 場景、glTF、相機、GPU 資源釋放或 R3F 掛載。先查 Three revision、React／R3F 配對、renderer 後端及宿主是否已有 render loop。不是新的場景引擎架構，也不預設改成 WebGPU。

## 流程
1. 畫出 renderer、場景、鏡頭、控制器、載入器、模型快取與 GPU 資源的所有權。獨立 Three.js 只用一個 render scheduler；R3F 只讀 [調度差異](references/r3f.md) 後操作，不在 Canvas 旁開 RAF。
2. 用一個 glTF／GLB 先驗證版本、外部 URI、座標、尺度、材質、相機及載入錯誤。非同步結果帶場景世代；退出時能取消則取消，不能取消就拒掛過期結果並清理自有資源。
3. 從 scene 移除物件不等於釋放。釋放自己擁有的 geometry、material、texture、render target、controls 和 renderer；共享資源只在最後擁有者釋放。材質與貼圖是不同物件，清理前先確認存活引用。
4. 先記載入時間、解析度、draw calls 和 frame time，再試收斂畫質、DPR、LOD 或資源大小；WebGL fallback 和裝置遺失不能靠靜態測試宣稱正常。

## 驗收與停止
取具備已知正確材質的合成模型，跑載入→旋轉／移動→退出→重進；重複後記 renderer 資訊趨勢，扣除有意保留的快取。驗證沒有殘留事件或額外 canvas。沒有 GPU 或瀏覽器時，相應驗收標 NOT RUN。

參考：[How to dispose of Objects](https://threejs.org/manual/pages/how-to-dispose-of-objects.html)、[Cleanup](https://threejs.org/manual/pages/cleanup.html)。
