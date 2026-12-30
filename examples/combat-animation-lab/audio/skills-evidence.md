# Agent 05｜原創音效與打擊感

## 路由實際使用

基準：DeepGame Skills PR #3、`e49d16259b8b8d61570f8a7a6f3140eb6123020e`，本機固定的 1.1.0 相關檔案。執行 `python scripts/deepgame.py validate`，45 Skills PASS。以下命令實跑結果隨本資料夾交付：

```sh
python scripts/deepgame.py route --request 'Design sword combat sound effects, Web Audio unlock, mixing, audio context lifetime, input and hit feedback, timing, cue playback and cleanup. Game audio on Canvas browser; no music.' --phase production --platform web
python scripts/deepgame.py route --request 'Design combat rendering feedback and VFX camera hit stop screen shake, hit feedback timing, sync sword sound effects to the same existing gameplay event without modifying the renderer' --phase production --platform web
```

- `router-audio.json` 選出 `game-audio-system`、`game-lifecycle`。前者落地為 10 個 PCM one-shots、手勢解鎖、單一 context、音檔重用及四聲上限；後者落地為 mute / seek / teardown 清理，急促重播無待播佇列，無重複全域事件、RAF 或計時器。
- `router-feedback.json` 另外選出 `game-rendering-feedback`，明列「without modifying the renderer」。聲音吃瀏覽器動作狀態機的同一份接觸幀，播放失敗無法改變其結果。未修改角色、特效或渲染器。音效關閉後視覺仍呈現擊中。
- 沒有技能衝突。路由有正確辨認 Web Audio 與限制，但不會生成 cue、核對同幀跨模組同步或調出裝置聆聽。建議補入共用事件表範例、記錄 cue 支援本機／data URI、標準生命週期檢查與「原音量必須聆聽驗收」欄位。

## 原創音效

全部由 `synthesize.py` 以 Python 標準庫產生：固定 seed 帶通噪聲、短促非和聲泛音、敲擊衰減與微弱空間反射，沒有外部錄音、受保護音樂、採樣包或可辨識旋律。蓄力是氣流漸強，突進是鞋底落點與摩擦；三斬的氣音、重心與亮度不同，三擊結合木質撞擊與短金屬共鳴，第三擊重量最高，收招與後跳保持低存在感。源素材適用專案既有授權。

- 10 個 WAV、合計 331,448 bytes，48 kHz、mono、16-bit PCM，長度 0.242–0.655 秒；所有檔案首尾樣本為 0、無 clipping。
- `checks.json` 逐檔列出長度、RMS、peak、SHA-256、首尾波形樣本及裁切數。最強 impact3 peak −2.73 dBFS；runtime SFX 匯流排衰減至 42%，同名限一聲、全體最多四聲。
- 兩次重建逐檔比對 byte-for-byte 一致。FFprobe 如實讀到 `pcm_s16le`、48,000 Hz、單聲道。
- WAV 是可直接解碼的輸出，不依賴專用解碼器或即時合成。Sound 工具在此任務未列出；此處是非音樂 foley 合成，不製作音樂。

## 合約與實測

蓄力、突進、收招、後跳在片段首幀起音；三聲揮刀在接觸前 4 個 24fps 取樣幀起音，打擊音在各段第 6、5、8 幀精準起音。完整連擊時間軸為 136 幀；打擊位於連擊的第 32、45、62 幀（0-based）。`mix_demo.py` 直接從 `web/src/timeline.ts` 讀出事件表，不維護第二套打擊時間；影片混音不改變每個 cue 的音高。請在最終 manifest 更新時重新產生影片音軌。

Chromium 158.0.8127.0 真實 Web Audio loopback：尚無手勢不建 context、不播放；第一次手勢解碼 9/10（刻意令一個檔案 404），第二次手勢重試補齊 10/10、沒有補播過期 cue。最高並行 4，低優先序未擠掉打擊音，自然到期與主動 stopAll 皆歸零，10 次開/關仍同一 context，dispose 結束 context、清空 buffer，重複安全；可攜 HTML 的 data-URI WAV 另有成功實測。`chromium-check.json` 含版本、解碼記憶體等。以 Playwright headless 測試音訊圖，不宣稱裝置喇叭、耳機主觀聆感、iOS Safari 或 Windows 已驗收（NOT RUN）。

```sh
# 從本例目錄；Python 3、Node 24+（影片混音需 Node 原生 TS type stripping）
python audio/synthesize.py
python audio/mix_demo.py --output /tmp/combat-combo.wav --report /tmp/combat-combo.json
# 另安裝 Playwright、提供其 Chromium 執行檔路徑
CHROMIUM=/path/to/chromium node audio/verify-browser.cjs
# 對齊從連擊第 0 幀開始的影片；apad 避免音軌較短時截掉畫面
ffmpeg -i combo-silent.mp4 -i /tmp/combat-combo.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 128k -af apad -shortest combo.mp4
```

真正目標裝置的音訊復原與畫面 FPS 不由上述 headless 測試背書。
