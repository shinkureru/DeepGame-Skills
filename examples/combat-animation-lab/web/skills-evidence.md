# Agent 04：展示介面、狀態機與效能

- 指派設定：GPT-6.2 Sol，Extra High（`xhigh`）。未查到推理後端遙測。
- Skill 固定基準：PR #3、`e49d16259b8b8d61570f8a7a6f3140eb6123020e`，`VERSION=1.1.0`；實際執行 Router，並核對鎖檔。執行結果留在 [tests/router-route.json](tests/router-route.json)。
- 初次 Router 未指定 adapter 版本，回傳 `Engine version unknown`；安裝、核對 React 19.1.0／Vite 6.3.5／TypeScript 5.8.3 後重跑如下，結果無 warnings、無 missing。不是把 React 當作影像渲染器，無需載入 Three.js/Phaser adapter。

```bash
python scripts/deepgame.py route \
  --request 'Build a React TypeScript UI shell with 2.5D combat animation preview using native Canvas 2D, frame scrubbing, performance profiling, game UI UX, lifecycle and automated playtest; no migration or existing game changes' \
  --engine react-typescript --engine-version 19.1.0 --phase implementation --platform web
```

| 實際套用的 Skill | 採用決策 | 驗證或產物 |
|---|---|---|
| `game-react-typescript` | React 僅承載 DOM 輸入和低頻投影。型別化片段、採樣、事件及進位是純函數；動畫 Runtime 擁有時間。 | `src/timeline.ts`、`src/runtime.ts`、`src/main.tsx`、鎖檔、tsc 及 Vite prod build。 |
| `game-lifecycle` | 唯一 rAF；暫停時不重畫；背景重設時間軸並停止聲音；退出取消事件監聽、rAF 和音訊。以票號使尚未解鎖的 play 不得覆蓋 seek／pause。 | sample/advance、循環重入測試；實測鍵盤與播放暫停、逐幀與重新播放；React StrictMode 開發生命週期。未做十次完整原生切頁資源量測。 |
| `game-ui-ux` | 用帶有語意標籤的真實按鈕、range、select，色彩不是唯一狀態。預設不播放音效；特效可關而保留姿勢、進度和命中。960×540 邏輯畫面與 CSS 手機尺度分離。 | 九個可用片段、完結停止、可尋址時間軸、逐幀、鍵盤、390px 響應式及真實 Canvas 截圖。未宣稱完整 WCAG、手把或實機測試。 |
| `game-performance-profiling` | 960×540 斜俯 2.5D 背景離屏繪製一次，rAF 更新不等於 24 fps 角色素材採樣，僅播放時重畫；UI 每 90 ms 低頻更新。記錄實際 Chromium RAF P50/P95 及 Canvas dispatch，非 GPU pipeline 計時。 | `tests/browser.mjs`，工具實測數據如交付報告。60 FPS 是目標；CPU 軟體環境不能當物理 GPU、鎖定 60 FPS 或手機驗證。 |
| `game-automated-playtest` | 先確認 atlas 解碼與真實 ready，實際點按與可觀測狀態斷言，保存有無 FX 的成像。確定性逐幀接口限開發／QA 建置，正式單檔不公開該接口。 | `tests/timeline.test.mjs`（8 案）、`tests/browser.mjs`（Chromium QA）、`tests/portable.mjs`（production `file://`）。 |

### 責任分界與觀測缺口

- 沒有 Router 技能衝突。FK/IK、權重與 PNG 圖集屬 Agent 01/02；本模組只讀資料。特效及音訊橋接各只有一個主實作（Agent 03/05），不重算擊中時刻或改造角色姿勢。待機仍為實際 Blender 肢體序列。
- 展示出口從資料推導 24 fps 與三個擊中幀，沒有把單張圖的 CSS 位移當作肢體動畫。片段所需的 2.5D 地面世界位移由獨立座標曲線驅動，不覆蓋原始骨架姿勢。
- Router 很好辨識 React adapter 與 QA／效能需求；未在單句中選出 sprite atlas 取樣相關 Skill。因跨代理已由 Agent 02 人工負責素材管線，沒有要另一個代理重新做圖集。改善建議：加入「離屏渲染→資料驅動 atlas→瀏覽器讀回」交接提案，並讓 UI、動畫、VFX、音訊共享 schema 及一組命中時序證據。
- 生產單檔讀入 12 個內嵌資產，無第三方網路請求；React、React DOM、scheduler、Vite 發布包原聲明與 MIT notices 附在單檔 template 和 `THIRD_PARTY_NOTICES.txt`。

### 最終瀏覽器結果（實際最終圖集）

[瀏覽器證據](tests/browser-evidence.json)：Chromium 158.0.8127.0 headless；桌面 1440×940，手機尺寸 390×844。8 項 QA 瀏覽器檢查通過，另 1 項正式單檔 `file://` 確認完成 3 擊、停在第 136 個顯示幀、無 QA bridge、無外網請求與依賴聲明。實際啟用 Web Audio 並成功解碼，不把無聲腳本當作 audio PASS。另有 8 項 timeline 自動測試皆通過。

共用執行器的一次播放量測約 55 RAF FPS（P50 16.7 ms / P95 33.3 ms）；Canvas dispatch 平均 7.64 ms（P50 6.30 ms / P95 13.70 ms）。這次量測未達穩定 60 FPS，不能排除同機其他工作影響；物理 GPU、Firefox、WebKit/Safari 及手機實機 NOT RUN。截圖和影片取樣不拿來代替即時 RAF 量測。
