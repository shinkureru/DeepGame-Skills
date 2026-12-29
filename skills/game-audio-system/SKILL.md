---
name: game-audio-system
description: "Design, integrate, and profile game audio: sound effects, licensed or original music, mixing, spatial cues, Web Audio unlock, audio context lifetime, mobile interruption, and cleanup."
---

# 遊戲音訊、混音與生命週期

## 適用與前置

適用於加入音效、音樂、環境層、音量控制、Web Audio 解鎖、行動 Safari 中斷或 FPS 下降。不做轉錄、重建或重現未提供／無權音樂。先確認引擎採用的音訊 owner、現有 mixer、來源授權、使用者音量／靜音、音訊格式和裝置。

## 執行流程

1. **設計 cue 合約。** 映射 gameplay event → cue ID、priority、loop/oneshot、mix bus、可否疊加、音量、最大同時 voice。Gameplay 狀態及玩家輸入仍在原系統，聲音未成功亦可操作；字幕、視覺或觸覺提供關鍵聲音的替代通道。
2. **管理音訊 owner。** Web 同一 app 優先重用引擎既有 Sound Manager 或一個 app-owned AudioContext；不在 render、scene mount 或每次播放時 new context。由啟用音訊的使用者手勢直接呼叫 resume／play，處理 Promise 拒絕和狀態；不中斷畫面、不繞過 autoplay、不做無限自動重試。iOS interruption 以實測及可重試操作恢復。
3. **分離背景與短音效。** 短 SFX 預解碼並重用 AudioBuffer，以新的一次性 source 播放；停止後 detach node 和事件。長檔測試串流／解碼／記憶體策略，不將所有音樂解碼存在 RAM。buses 分 master、music、SFX、UI 及語音（若適用），檢查 limiter／ducking、背景循環接點、同時 voice 上限、距離衰減與耳機偏差。
4. **生命週期。** Scene 擁有 subscriptions、聲源、位置更新與 timer；正常退場停／disconnect 並釋放引用，不關仍共享的 context。App 退場才 close 自有 context；隱藏是否 suspend 依產品背景播放需求。中斷後不補播堆積的短音效，保持設定與使用者 mute。
5. **先量測再調參。** 比較真正不啟用／啟用無播放／播放但靜音／實際播放，同樣場景及重播。區分首音 fetch/decode、mixer／DSP、UI render、GC／thermal。記 context 數、active voices、占用 buffer、CPU frame time、p95／p99、drop 與音訊狀態變化。避免 per-frame console 或每個音效綁新全局 listener。

## 驗證與完成

測首次手勢、無聲入口、mute／resume、background／foreground、系統音訊中斷、10 次場景往返、voice 壓力與長音循環。實測同時 voice 受控、不增生 context，retained 引用無單向成長。記環境、引擎／瀏覽器版本、合成測試與真機各自結果。需要 API、iOS 與格式考量時讀 [Web／原生音訊](references/audio-runtime.md)。
