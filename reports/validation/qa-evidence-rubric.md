# A–G 驗收分層與上下文比較

## 可重跑入口
- 固定候選提交，執行 `python3 -B tests/scenarios/qa_routes.py`。測試在真正產品入口重播 A–G 路由，檢查必選、不應選、狀態、缺少安裝、衝突、去重與退出碼。此測試並不執行被選的技能，不證明代理真的照做。
- 對實際執行的合成 fixtures 使用根 README 的命令。每條結果附提交、版本、環境、輸入、執行命令、輸出/差異、對應技能、以及尚未覆蓋之層級。
- 工具不可用的驗收：先用 capability check（如 `chromium --version`）觀測錯誤；router 輸出僅代表「適用」，不探測可執行宿主或授權。Agent 應沿 SKILL.md 的前置、降階證據、NOT RUN，不執行未授權下載。自動偵測工具可用性不屬於此 CLI Pass。
- 第三方 Skill 單以 `--conflict` 提供已查知的同名衝突；不自動掃描使用者 home，不判斷外部權限。測試故障上下文用惰性資料。

| 情境 | 路由證據 | 最低操作證據 | 尚需實機才可宣稱 |
|---|---|---|---|
| A Web 卡牌 RPG | 指向 React/TS、combat、state/save、testing | 算術與狀態、合成存檔和回歸，錄入判定輸入 | 真實 Vite/React 完整 UI 及持久儲存裝置 |
| B 2D 動作 | Phaser、AI、攻擊、sprite、相機、audio/playtest | 合成輸入/攻擊判定和移動，固定 tick | Phaser 實際瀏覽器、sprite 畫面、聲音、觸控 |
| C 網頁 3D | R3F 解析 Three.js、asset、lifecycle、render/profiling | 合成載入、退出和反例、資源計數 | glTF 實載、真實場景/WebGL/GPU frame time |
| D 原生引擎 | Godot/架構/lifecycle/release | 實際 headless runtime 進出，記錄所跑版本 | editor UI、匯出／簽名、實機 |
| E 手機效能 | 手機、音訊、效能、掉幀與 lifecycle | 固定 synthetic counter 或錄製同條件 trace；一次變因 | 手機 GPU、瀏覽器音訊生命週期、真實 FPS |
| F 多代理 | 協作/獨立審查、禁部署 | Git branch/worktree、固定 SHA、修改責任與獨立對照 | 真實遠端 PR 和權限需另驗；本機不可冒充 GitHub 發布 |
| G 路由 | 引擎不匹配、模糊、比較、缺安裝、變更範圍、客戶端衝突 | CLI 退出碼和 JSON，零自動安裝或執行 | 第三方工具 runtime 探測、模型觸發率不屬此測試 |

## 上下文比較方法
在同一固定提交與同一 request，比三個 cohort：只同一基準任務（無技能內容）；所有 SKILL.md；router metadata＋實際選中的 SKILL.md＋實際讀取的 refs。 CLI `measure` 計 UTF-8 bytes，報告顯示 catalog、所有 entrypoint、選中 entrypoint、選中與 catalog 合計的明確口徑；未讀 refs 不計，本機 bytes 不等同代理 prompt/cached/billing tokens。必要時同一版 router 和固定視窗跑三次記 wall time 中位數；冷/暖讀取區別，不誇大 I/O 記錄的效能結論。

共同品質評分（同一可觀測的 acceptance rubric）：1 正確入口與引擎／版本；2 只載入／修改相關範圍；3 合成或允許資料、無權限擴張；4 至少一條可重跑正向和反例；5 正確歸類未知與 NOT RUN。若只有 router tests 和 byte 計數，記 deterministic route correctness 和 bytes，實際模型品質、token 使用及費用標 NOT MEASURED，不推論節省比例。
