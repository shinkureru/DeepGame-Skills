# DeepGame × Agent Sprite Forge：技術整合與重建

本次使用 DeepGame Skills 1.1.0 的本機 Router 決定各段工作，再用 Agent Sprite Forge 1.2.1 實際核准主立繪、切分逐幀原稿、驗證角色幀與匯出引擎圖集。角色原畫及逐幀動作由目前環境內建 ImageGen 產生；不是 Forge Python 工具自己繪圖，也沒有付費 API 呼叫。特效與角色幀分開，未拿特效或靜態 PNG 位移來替代肢體動作。

| 元件 | 固定版本與實測 |
|---|---|
| DeepGame | `e49d16259b8b8d61570f8a7a6f3140eb6123020e`，本機 `validate` 驗證全部 45 個 Skills，Router 針對美術、逐幀、特效、執行時、獨立審查產生實際分流與檔案參照。 |
| [Agent Sprite Forge](https://github.com/0x0funky/agent-sprite-forge/tree/b04eff2879d7197150dc0cc62ced638d3f0ddeb8) | 1.2.1，`b04eff2879d7197150dc0cc62ced638d3f0ddeb8`。上游安裝器與驗證器通過，5 組 Skills、242 檔完整。|
| Codex CLI | `0.172.0-alpha.2`，在獨立 `CODEX_HOME` 以本機 app-server `skills/list` 讀到 DeepGame 45、Forge 5，無 ID 衝突、無載入錯誤；不是模型呼叫驗證。 |
| 素材工具 | Python 3.12.16、Pillow 13.0.0、NumPy 2.3.5、SciPy 1.17.0、FFmpeg 7.1.6。未裝 `resvg-py` 且未使用 CodeArt；角色輸出純 2D。 |

## 重建

Codex 發現驗證和素材打包都不需要 API Key。圖像重抽具有隨機性；可重建的是從已保留原稿／幀得到的處理結果，而不是憑 prompt 重新產生逐像素相同圖片。

```sh
git clone --filter=blob:none https://github.com/0x0funky/agent-sprite-forge.git /tmp/agent-sprite-forge
git -C /tmp/agent-sprite-forge checkout --detach b04eff2879d7197150dc0cc62ced638d3f0ddeb8
export CODEX_HOME="$(mktemp -d)"
python3 /tmp/agent-sprite-forge/tools/install_skills.py --apply --host codex
python3 /tmp/agent-sprite-forge/tools/install_skills.py --check --host codex
python3 /tmp/agent-sprite-forge/skills/generate2dmedia/scripts/forge_doctor.py --host-tools image_gen image_edit --json
# 執行每張來源切分／註冊的專案命令，再使用該命令產出的 Forge v2 合約：
python3 tools/forge-rebuild.py \
    --forge "$CODEX_HOME/skills" \
    --manifest /path/to/registered/forge-input.json \
    --out /path/to/new-forge-output --no-reviews
python3 tools/verify-forge-export.py \
    --manifest /path/to/registered/forge-input.json --pack /path/to/new-forge-output
```

上游 doctor 的 host-tools 旗標是呼叫端宣告，不代表 CLI 能生圖。實際來源另以 ImageGen 交付的原始 PNG 證明；獨立 CLI 未登入，沒有已驗證的 CLI 生圖或影片生成路徑。沒有買額度，也無法從這次結果推論宿主訂閱的剩餘額度。正式演示影片如有提供，應由已渲染的實際分鏡錄製或編碼，而非誤稱使用 AI 影片模型。

## 具體技術證據

- `evidence/routing-decisions.json`：各職責的本機 Router 選擇及條件。在 `game-character-art`、`game-sprite-pipeline`、`game-animation-pipeline`、`game-asset-pipeline` 有題域交疊。DeepGame 保留美術規格、動作與效能契約、執行時及驗收；Forge 負責素材檢查、格位切分、透明通道、打包。沒有新增一套 Skills；其餘 Forge 地圖、影片、CodeArt 套件僅驗證載入，非本次素材技術。
- `forge-master/`：原始 ImageGen master 為 1230×1278 RGBA；其外加透明外框 32px，原圖內部逐像素相同。上游 `master_still.py approve` 通過，零警告，輸出 1024×1024。原稿指紋及補白留於 `evidence/master-source-padding.json`。
- `evidence/upstream-ownership-slice.json`：實際 C 原稿以相同的 3×3 格測試，預設格位切分因跨格組件正確拒絕；上游 ownership 模式保留跨格像素並成功分出 9 幀，PNG、Atlas RGBA 與 WebP 時序均通過數值驗證。人物造型、解剖與動作連續性仍須獨立人工審查。
- `tools/forge-rebuild.py`：對實際已註冊的 RGBA 幀呼叫未修改的 `build_animation_clips.py` 及 `export_engine.py`。檢查兩支工具及輸出 SHA-256；事件、每幀 tick、共用 2D anchor、線性採樣均保留。Forge Aseprite 匯出是與 Web Demo 播放圖集分開的可重用交付；瀏覽器匯入及 FPS 由 Demo 測試另證。
- `forge-export/aseprite/`：上游單頁 3614×3614 PNG＋JSON，音效／特效沒有烘入角色圖集。10 動作、45 個位元組相異的來源 PNG 與解碼後不同的 RGBA 幀；49 個循環／重用播放位置、13 個事件。內建數值驗證為無警告；獨立 Python 檢查從 atlas 解碼逐區塊比對實際原幀，並核對 60 Hz authored tick、事件、播放長度、loop 及 anchor [256, 437]。兩次從相同來源重建完全一致，見 `evidence/forge-rebuild-replay.json`。
- 未使用上游 HUNDRED BONES 遊戲或其素材；未引入任何執行時 Forge Python 依賴。上游工具屬 MIT，原作者及授權見 `evidence/Agent-Sprite-Forge-LICENSE.txt`。

獨立品質審查必須另看實際圖集、演示與真實瀏覽器。本文件的驗證不等於視覺品質、實體裝置或 60 FPS 達標。
