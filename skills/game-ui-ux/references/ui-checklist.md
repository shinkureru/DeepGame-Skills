# HUD 可及性與操作驗證

| 情境 | 用例、證據 |
|---|---|
| 鍵盤／控制器 | 各自先不碰滑鼠，進入設定改音量／減動態，Back 回上層並回到原焦點；暫停時方向輸入不要穿透到角色。 |
| 觸控／縮放 | viewport 直向、橫向、貼瀏海、系統字體大、單指 tap 與 cancel；在全螢幕、未全螢幕和鍵盤遮蔽時重新量點位。 |
| 文字／顏色／聲音 | color-off／mute／字幕 enabled，仍能分清成功失敗、角色事件與主要可互動目標。看長字、換行、截斷替代及縮放。 |
| 動態與畫面清晰 | reduced-motion 設定（Web 可讀 prefers-reduced-motion，但也提供明確遊戲設定）停非必要相機／UI 大動作；相同資訊仍顯示。 |
| 退場與讀取 | 連續開關選單、切換場景，確認 focus、listener／observer 基準，非同步完成不改已關掉的視圖。 |

WCAG 2.2 是 Web 指引：2.5.8 AA 是 24×24 CSS px 且有例外（如 spacing），2.5.5 AAA 是 44×44 CSS px 且有例外；不能當成各原生平台固定 dp 或全遊戲認證。2.5.7 Dragging Movements 在非必要拖曳情況要求非拖曳單點替代。與 2.5.2 Pointer Cancellation、2.3.3 Animation from Interactions 一起比對適用成功準則。遊戲還可用 Xbox Accessibility Guidelines 補足跨輸入、字幕與動態辨識；依實際需要選取、測試，不將參考當認證。

來源：[WCAG 2.2 Recommendation 2024-12-12](https://www.w3.org/TR/2024/REC-WCAG22-20241212/) · [Xbox XAG 104 字幕](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/104) · [Xbox XAG 107 輸入](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/107) · [Xbox XAG 117 動態](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/117)。
