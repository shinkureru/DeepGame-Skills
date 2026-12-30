# Agent 05｜DeepGame Skills 實作紀錄

實際呼叫 v1.1.0 Router，非抄錄 SKILL.md：

```sh
python3 "$DEEPGAME/scripts/deepgame.py" route \
  --request 'Build a pure 2D sprite combat animation presentation with PixiJS sprite animation, game audio system and responsive mobile UI performance. No deployment.' \
  --engine pixijs --engine-version 8 --platform mobile
```

完整機器輸出：`tools/router-presentation.json`；status ok、missing []、環境 PixiJS 8、mobile；限制 no deployment。React 只負責語意化控制介面，時間軸與畫面單一 owner，沒有再裝第二個遊戲引擎 adapter。

| Router 選用技能 | 本次執行與可查產物 |
| --- | --- |
| game-animation-pipeline | `src/timeline.ts` 用實際 source frames、每格 durationsMs／60 Hz ticks、10 個 clip、全段無縫回原位；`src/cues.ts` 由 frame marker 作視聽觸發，無虛構 gameplay 傷害。Node 規格測試含前後格、不同曝光、事件去重；無靜圖旋轉代替動作。 |
| game-sprite-pipeline | `src/assets.ts` 驗證來源尺寸／路徑／pivot／事件，使用真實 Forge 前處理逐格 PNG，原始格檢視不含特效；舞台、actor、石像訓練目標三分離。 |
| game-audio-system | `src/audio.ts` 產生 9 種本機短 FX，不使用既有音樂或錄音；音效預設關閉，手勢解鎖、同時聲部上限、分頁隱藏與卸載釋放。FFmpeg 演示版對同一音效演算法按 marker 混音。 |
| game-pixijs | `src/stage.ts` 硬體 WebGL 用 PixiJS 8.12；明確軟體 GL 或無 WebGL 使用 Canvas 2D（同一 RGBA 素材，非佔位）；舞台容器正交座標，特效 Canvas2D 獨立。 |
| game-mobile-optimization | 低 DPR／低特效解析度、最多 3 層重疊 cue；`tools/smoke-browser.mjs` 實際 Chromium 1280/390/320 CSS px、audio/VFX 開啟時採樣 rAF，保留 p50/p95/p99、樣本數與測試條件，不以雲端軟體數字代替實機。 |
| game-lifecycle | `src/engine.ts` 單一 RAF，避免同時 Pixi Ticker 跑模擬；背景重置時基、取消載入與事件，stage / GPU 素材及音源釋放。 |

能力邊界：原生 Sprite Forge 負責透明動作 sheet 切格及包裝，由素材代理提供證據；此模組保持播放責任，不另外開發素材生成器。未連線任何付費 API、未部署。
