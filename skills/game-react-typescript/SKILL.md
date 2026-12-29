---
name: game-react-typescript
description: "Implement or debug a React, Vite, and TypeScript game shell with deterministic game rules, input, render projections, and lifecycle-safe effects."
---

# React／TypeScript 遊戲殼

## 適用與前置
React 操作介面、卡牌／回合制規則、Canvas 或外部引擎掛載。先讀套件鎖檔、路由入口和既有狀態來源。React 不等於 3D 引擎；R3F 或 Phaser 渲染問題加對應技能，不預設換框架。

## 流程
1. 將規則與 React 渲染解耦：用型別化命令、狀態與可注入 seed 測試規則。表現用投影讀狀態，規則不得依賴 UI 是否 render。
2. 回合遊戲不必常駐 RAF；即時遊戲的 frame state 交給已存在的 runtime，以合適頻率投影 HUD，不每幀 setState 或把整個世界放進 Context。量測 rerender／commit，只有數據支持才加 memo 或切 store。
3. Effect 只同步外部資源（訂閱、DOM、音訊、runtime 等），遵從 setup／cleanup 配對；需求變更用穩定輸入或明確重建。試開發 Strict Mode 額外掛卸載，勿關掉它來掩蓋洩漏。
4. 以鎖檔版本使用現有 typecheck、單元及建置命令。檢查 production base path、資源網址、鍵盤／觸控與可及焦點，不依賴 dev server 相對路徑。

## 驗收與停止
測兩組固定 seed 指令、非法動作、返回路由後一次掛載、畫面焦點與 resize，核對可見 UI 和持久化若在範圍內。比較改動前後 React commit 次數及 p95；瀏覽器未跑不能以純函式測試宣稱通過。
 
參考：[React Effects](https://react.dev/learn/synchronizing-with-effects)、[Vite Build](https://vite.dev/guide/build.html)。
