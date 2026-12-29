# Web Audio 與原生音訊參考

- **生命週期不等於切斷喇叭。** Gain=0 只是靜音，graph 仍可能處理工作。要排查 FPS，區分 graph 未建、建但沒播放、播放靜音、正常播放。背景恢復要核對實際 state；主動 suspend 和系統中斷的語意不同，Safari 的實際行為按裝置／版本測，不等同其他瀏覽器。
- **App-owned graph。** 先記使用者 tap 時間、resume 完成／失敗、首次聲源時間、context IDs、active source counts。離場解除該 owner listener、停止工作與節點連線，再丟引用；close() 釋放系統裝置資源不代表 JS 引用一定自動消失。
- **預算參考。** 解碼 PCM 用 `seconds × sampleRate × channels × bytesPerSample` 估算。60 秒、48 kHz、2 聲道、32-bit float 需 23,040,000 B，約 22 MiB，不含複本；MP3/Opus 檔案大小不是 decoded size。引擎壓縮／streaming 有 CPU、IO、latency 交換，必須 A/B。
- **引擎對照。** Phaser 3.90.0 檢查已存在的 WebAudioSoundManager 與 unlock，不在 Scene 局部新建 context。Godot 4.5 設 buses 和 AudioStreamPlayer，依目標匯入檢查 loop/stream，官方 Audio buses 自身標註未針對 4.5 更新，需實機核對。Unity 6000.0 Audio Profiler 看播放聲源、聲音處理 CPU、streaming 與記憶體；AudioClip import Load Type 用數據選，非固定全部 streaming。
- **聲音製品。** 音量、靜音、音樂／音效／語音分別控制，重要資訊有替代呈現。小型測試採已授權 SFX 或原創非音樂測試訊號；不得使用真實使用者資料、外傳素材或要求麥克風權限來重現播放問題。

來源：[W3C Web Audio 1.0 Recommendation](https://www.w3.org/TR/2021/REC-webaudio-20210617/)（1.1 草案不等於現行裝置契約） · [Safari 開發工具](https://developer.apple.com/documentation/safari-developer-tools/inspecting-ios) · [Phaser 3.90.0 WebAudioSoundManager](https://phaser.io/oss/docs/api-documentation/3.90.0/class/sound-webaudiosoundmanager) · [Godot Audio 4.5](https://docs.godotengine.org/en/4.5/tutorials/assets_pipeline/importing_audio_samples.html) · [Unity 6 Audio Profiler](https://docs.unity.com/en-us/engine/6000.0/manual/audio/profiler) · [Xbox XAG 105 音訊可及性](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/105)。
