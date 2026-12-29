# 素材清冊與審核

| 欄位 | 基準內容 |
|---|---|
| Asset ID / revision | 合成範例：npc-vendor-idle@2 |
| Role / owner / approved by | NPC idle／美術負責人／審核人 |
| Editable source / derived | 原始 Blender 檔／runtime GLB |
| Provenance | 原創；或原始 URL、素材頁、版號、取得日期 |
| Rights | 可改作／可商用／可再散布分別核對；必要署名與 NOTICE；臨時素材注明不得發布 |
| Export | 工具／版本、profile、目標 renderer、尺寸、色彩空間與壓縮 |
| AI trace（選填） | 模型與設定、seed 若可用、已授權參考 ID、人工更正、採用結果；不放帳密或私人輸入 |
| Integrity / verification | 內容 SHA-256、引擎實畫／聲音證據、裝置、狀態 |
| Rollback | 前一版素材 ID 與發行基準 |

- 保留可編輯母檔與獨立原始生成檔；一次只改一種變因。透明資產在深淺兩背景檢查殘邊；動畫比對比例、關鍵姿勢、接觸點；音效檢查實際混音、循環接點及製品授權。
- 音樂和音效用途分開。使用原創或有權素材，不轉錄、重組或以近似編曲保留受保護歌曲可辨識的旋律或段落。只編輯實際提供且有權的音訊，不補不存在的原作音軌。音樂原創走依專案已核准的創作流程；新增外部生成服務前先釐清授權與資料流向。
- C2PA 內容憑證是來源聲明，不證明權利、同意、真實性或商業授權；轉碼可能移除憑證。保留原檔及清冊。
- 分別核對單一 CC0 素材頁及內附聲明，不將整站、Logo 或其他作者素材視為 CC0。外部工具／腳本不因公開可讀就能直接執行，也不隨包分發。

## 從生成、加工到匯入的最小交接

1. 圖像：以批准的單幀和尺寸定調，驗證輪廓、色彩與 alpha；保留校準用原圖，切片前先比對人物腳點或裝備插槽。生成圖不直接覆蓋正式圖集。
2. 動畫：先核准起始、接觸、收勢三個關鍵姿勢，才輸出中間鏡頭或骨架曲線。若生成的是影片，僅以可編輯的衍生 frame tracks 進引擎，檢查前後輪廓、時間戳、循環縫；重定位須測骨骼比例和手腳接觸點。不將生成影片的時間軸當 gameplay tick。
3. 音訊：先建立已授權原創 sample 的 cue 表，輸出無損母檔及平台測試檔；做峰值、長度、loop 接縫、mono/stereo 或 spatial 摘要，再匯入 mixer bus。文字指令、生成檔、後製與實際播放證據分別紀錄。

來源：[Creative Commons CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) · [C2PA Explainer 2.2](https://spec.c2pa.org/specifications/specifications/2.2/explainer/Explainer.html) · [OpenAI 圖片生成與編輯](https://developers.openai.com/api/docs/guides/image-generation)。
