# Agent 03｜內插取樣、刀跡與命中辨讀

## 實際執行與責任

- 基準：DeepGame Skills 1.1.0，GitHub PR #3，`e49d16259b8b8d61570f8a7a6f3140eb6123020e`。使用固定基準回讀的本機 Router、索引及技能入口；`router-validation.json` 是 CLI `validate` 的 45 項輸出。這是離線路由，不是宿主實測自動選技能。
- `route-animation.json`：`python scripts/deepgame.py route --request "戰鬥動畫逐幀檢視，補幀取樣、Atlas、命中特效、打擊回饋與效能" --language zh-TW --platform web --phase implementation` 實際選出 `game-animation-pipeline`、`game-combat-system`、`game-lifecycle`、`game-system-testing`。
- `route-vfx.json`：同 CLI 輸入 `2.5D sprite atlas animation VFX, hit stop, screen shake, visual feedback`＋`--platform web --phase implementation`，實際選出 `game-rendering-feedback`、`game-sprite-pipeline`、`game-lifecycle`。這個路由是用於劃分特效工具，不代表已新增全螢幕震動或 hit stop。
- `route-review-readonly.json`：`--request "只檢查角色立繪和卡牌插畫的畫風一致性" --scope read-only --language zh-TW --phase review` 取自 v1.1 使用指引的唯讀示例，實際將 `game-art-review` 標為唯讀。我僅讀動畫圖集並輸出 QA 證據，不改 Agent 02 的模型或圖集，也不把作者的素材檢查當獨立審查。

| 生效技能 | 運用與可檢驗結果 |
|---|---|
| Animation Pipeline | 沿用動畫代理的 Blender 關節、肢體、腳點、掛劍與動作錨點。動畫師手定風格化關鍵姿，局部 easing 內插並經 IK/FK 解算後以 24 Hz 實際渲染，不在網站用 PNG 旋轉代替。三次接觸是各 clip 第 6、5、8 幀（零起算），不是特效命中判定。 |
| Sprite Pipeline | `inspect_atlas.py` 逐格以 Pillow 回讀真正的 RGBA 圖集。檢查尺寸、每段範圍、裁切、透明、RGBA 與 alpha 進動、鞋底／劍柄／劍尖投影，並輸出深／淺雙底無特效對照。重複幀報告，不任意丟幀。 |
| Rendering Feedback | `../web/fx.js` 把蓄力環、突進／後跳塵線和最後六個實際劍尖與護手樣本的細帶放在角色後層；接觸火花上層，只佔局部，無大面積閃白。效果關閉完全不碰 Canvas，減少動態保留接觸十字。 |
| Lifecycle | 不開新的 RAF、listener、timer、Worker 或獨立粒子模擬，繪圖取時間軸提供的進度。seek、倒放檢視、重播不遺留場景資源，每次 save/restore。 |
| System Testing | `test-effects.mjs` 測關閉、事件前後、seek 相同輸入、上限、投影錯峰、低動態和還原狀態。這些規則測試並非畫面／實機驗收。 |
| Combat System | 本代理只消費唯讀命中時間資料；不修改狀態、傷害、碰撞或假人反應。本案的光效和 playhead 可獨立切換。 |

## 取捨與路由缺口

- `route-vfx-colloquial.json` 的「做戰鬥命中特效」回傳 Combat System／System Testing，漏掉 Rendering Feedback；`route-review.json` 用英文概述 visual QA 時要求澄清。按交付物把動畫／繪圖／驗收拆開，採已驗證的詞和唯讀 scope，不改 Router。本案建議增加繁中「命中特效」「刀光／刀跡」及英文「visual QA」「contact sheet」正負例，分別與戰鬥數值、產圖任務做互斥測試。
- 從製作腳本讀得九段共 43 個已指定姿勢節點（含首末與段間對接，非 43 個不同剪影），另外求解 93 個中間樣本，總計 136 個實際渲染格。24 Hz 幀採樣和瀏覽器重繪頻率分開。同一姿勢允許於 60 Hz 中重繪，並非 60 張受控人工姿勢。沒有使用 AI 影像補幀：原始關節來源可直接再取樣，避免補幀模型把刀尖、袖擺和握點生成不同輪廓，或在命中幀挪動事件。在需要時提高源取樣並用相同投影重算軌跡，先比對定格與原速。
- 特效不是角色動畫替代，也不縮小或移動角色 PNG 來演出肢體。世界位置由放映程式控制，特效不累加相機漂移。畫面素材之外不宣稱接觸是物理碰撞。階段峰值 23 個 stroke/fill 操作，不代表整頁 FPS。
- 同一批資料若已經由 `game-art-review` 配成唯讀，不讓該技能執行重生或修補。這裡製作 VFX 和圖集檢查是分開的任務，有效 VFX 並不證明素材風格或足部接觸已驗收。

## 可重跑檢查

從實驗室目錄：

```sh
node --test fx/test-effects.mjs
python fx/inspect_atlas.py web/assets/character/manifest.json \
  --report fx/atlas-qa.json --contact-sheet fx/atlas-contact-sheet.png
# 選配：有 Playwright 及 Chromium 的環境。未安裝時不要把測試省略假裝 PASS。
CHROMIUM_PATH=/path/to/chromium node fx/test-browser.mjs
```

- Node 24.24.0 規則測試：**6/6 PASS**。
- Linux Headless Chromium 158.0.8127.0 真實 Canvas 模組測試：**PASS**，輸出 `browser-probe.json`。同一固定命中第 3 段樣本，關閉與接觸前上層均為 0 個可見像素；下層細帶 2,641／518,400 像素，上層火花 261，減少動態 184。同序列重播像素摘要相同，上下文狀態恢復。固定原先 3,200 像素上限，初稿 3,669 未過，縮窄刀跡帶後通過，不是放寬測試。此為模組 fixture，不是完整 Demo、GPU 效能或真機驗收。
- 實際圖集檢查及逐幀對照見 `atlas-qa.json` / `atlas-contact-sheet.png`。即使這些量化通過，仍應關閉特效以原速目視確認肢體、相鄰支撐腳接地、起落及收招。不以矩形和像素差判定畫風有無精緻。
- **實際圖集 PASS**：在 Blender 4.3.2 產生的 3,840 × 3,840 RGBA 圖集回讀 136 格，每格 320 × 320、24 Hz；九段都有不同 RGBA 與不同剪影。零空白、零裁邊、136 筆四個投影點皆在格內；八個切段接縫 alpha 變動均為 0。待機首末同剪影，蓄力最後兩格有意保留同一姿勢，未假造「136 格皆不同」。整張 PNG SHA-256：`edc2ff1cd81faac1ad5f44f06f7a1da5bbdda949e26891a0c8bdfed0237ca92f`。
- 有／無效果必須分開審查。讀取無特效實際圖格後，起勢背側蓄劍、突進提腿、三段不同水平／斜向的刀尖落點、後跳縮腿與落地收膝皆可辨識。第三段接觸前最大相鄰刀尖位移 96.13 source px（41.67 ms），是快速投影弧，不是遺失格；不能單憑這個數字確認真實慣性。沒有在本子任務測物理碰撞、遊戲手機效能或實機 GPU。
