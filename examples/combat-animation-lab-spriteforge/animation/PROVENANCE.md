# 角色獨立逐幀素材｜DeepGame × Agent Sprite Forge

## 實際來源
- 原創白髮劍士 Model Reference：Agent02 的 built-in ImageGen 透明主圖，原稿需與本包一起保存。ImageGen 後端模型細項未公開；沒有透過付費 API、沒有購買額度、沒有合成影片後冒稱畫格。
- 使用同一張參考圖作為實際 edit/reference input，Agent03 發出 5 個 built-in ImageGen 請求。每請求作 3 × 3 九個依動作表重畫的獨立主體，原始檔皆 1254 × 1254、8-bit RGBA、真實透明，非透明背景示意格。原始圖 `raw/sheet-A.png` 至 `sheet-E.png` 保留，提示詞見 `tools/prompts_base.txt` 與 `prompts.json`；分格與時間軸在 `choreography.json`。
- 無 image-to-video 路線；沒有宣稱執行上游 `video2dsprite` 或像素專用 motion。實際採用 Forge 的 **host_image → approved master → 通用 RGBA ownership slicing → 已登錄獨立關鍵畫 → clip builder → atlas**，角色身體、手及刀位逐格各自繪製。特效獨立、不嵌入角色畫格。無骨架變形、重複靜態 PNG 旋轉、縮放冒充動作或混色補幀。
- Costume invariants：側面朝右，銀白短髮與窄馬尾、白色肩披、青色細腰繩、深藍長外套與金色圓刀鍔。各畫格由同一模型條件重繪，仍可能有手勢、布料、次要細節細微變化。這不是人工逐像素修整的最終商業量產資產。

## Forge 整合
- Agent Sprite Forge v1.2.1 Git commit `b04eff2879d7197150dc0cc62ced638d3f0ddeb8`。獨立 Codex 技能目錄安裝由 Agent01 管理。使用原始的 `assemble_frames.py --sheet … --rows 3 --cols 3 --slice ownership` 對 A–E 各真正處理一次，每組 9 張精確打包。沒有以重寫工具冒稱整合。
- 上游讀出每個分格當中的可見畫數，不把越界刀尖切掉。A r2c1 左溢 3 px／1 px；B r0c1 左溢 72 px／11 px；C r0c2 左溢 244 px／10 px 及 r2c2 左溢 5 px／2 px；E r1c0 右溢 3 px／2 px；D 無邊界跨越。上游 ownership 判定全部 resolved/clean，沒有遺留在分格外的未分配主要形體。目視檢查 B、C、E 主要動作的武器與前後肢完整。
- 上游逐張 RGBA、atlas 對照和 WebP 解碼皆 PASS；切片預覽是 9 張不同動作的來源對照，不是 runtime 使用的單一 loop。其 `loop_seam` 標記 needs-visual-review，值 A=1.323632、B=1.182468、C=1.108887、D=0.995317、E=0.902729；無上游閾值。這不宣稱每張混合動作大圖可無縫播放。
- 後處理 `tools/register_frames.py` 僅使用 Pillow + NumPy，所有畫使用一個 0.88 倍 Lanczos 比例，依腳底與中心在同一 512² 透明畫布定位，註冊點 [256,437]。僅清除 ≤4 alpha 背景雜訊、孤立淡霧、邊緣明顯洋紅污染，不動內部彩度，不畫新肢體。已畫出的飛行姿勢使用各自的整像素高度以辨認落地。執行角色水平移動和特效交由 Demo；角色本體高度不在 runtime 疊加跳躍位移。
- `out/forge-input.json` 為真實上游 clip builder v2 來源 (host_image、linear、false pixel-art)。最終上游 45 畫格／10 動作，完整 Aseprite 匯出與各 clip WebP 見 Agent01 的產出。重建可用 `tools/rebuild_sprite_assets.sh`，不需重新呼叫圖像生成。

## 實測
| 動作 | 實際播放位置 | 位置內不同繪製格數 | 長度 ms | 相鄰 premultiplied RGB MAE（僅診斷） |
| --- | ---: | ---: | ---: | ---: |
| idle | 4 | 4 | 667 | 3.38–5.71 |
| charge | 5 | 5 | 633 | 8.07–12.07 |
| dash | 5 | 5 | 367 | 10.34–13.13 |
| attack | 4 | 4 | 383 | 7.79–9.24 |
| combo | 8 | 8 | 617 | 6.66–10.72 |
| jumpHeavy | 5 | 5 | 583 | 9.60–15.38 |
| ultimate | 6 | 6 | 767 | 8.08–10.97 |
| recover | 4 | 4 | 533 | 8.92–10.33 |
| backstep | 4 | 4 | 367 | 5.88–11.55 |
| hurt | 4 | 4 | 450 | 9.73–11.96 |

- 45/45 RGBA 解碼內容各異；每幅有透明及可見區，無可見 art 觸及輸出邊界；事件索引、幀時間、剪輯數目均驗過。`qa_animation.py` 可重跑，`delivery-qa.json` 可查。Combo 前三格刻意借用普通攻擊的共同起手，收招末格回到既有 Idle，因此有 49 個播放位置而非 49 個不同原畫。
- 動作為遊戲 key poses，idle 的細小呼吸和 attack 的衝勁採非均勻曝光。低速逐步播放可看見段落內畫張變化；不能把 60 FPS 渲染與 60 張不同手繪姿勢/秒混為一談。
- 目視逐格看了 5 原圖、黑底對照、共用根的 contact sheet；武器帶過身體但沒有把速度線畫入人物。硬體、FPS、動態視覺審查由 Demo 及獨立 reviewer 另驗。

## DeepGame v1.1.0 實際技能用法
- 實際執行 Router（結果檔 `work/deepgame-route-animation.txt`）。回傳 animation-pipeline / automated-playtest / combat-system / lifecycle / system-testing。
- `game-animation-pipeline`：定 clip ID、共用 ground root、60 Hz 的非均勻 exposure、循環/once、刀接觸和攻擊 event 分離。jump、backstep 與 hurt 有獨立 redraw 而非反向播放。
- `game-combat-system`：僅用作展示 event/cue 界線，動畫/FX 音效事件不改遊戲權威傷害值；未實作實際戰鬥規則。
- `game-system-testing`：實際執行素材解碼及固定起點的時間軸 assertions。自動瀏覽器操作與影片 capture 另外交由 Agent05 與 Agent06 驗證，並不視作本份資料的實機驗收。
- 所有外部技能為指引與驗收合約；只執行已鎖定版本的 Forge 素材處理工具，不接觸帳密或付費服務。不新增重複技能。
