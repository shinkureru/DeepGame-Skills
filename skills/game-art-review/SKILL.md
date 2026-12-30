---
name: game-art-review
description: "Review game art against an approved style target using contact sheets, actual-size crops, silhouette, identity and visual QA evidence. Read-only. Not code auditing or automatic regeneration."
---

# 美術一致性審查

此技能只審查，不改圖、不寫入正式目錄、不啟動重生或上傳。收齊核准母圖、版本、待測圖、實際遊戲尺寸及背景。缺基準時可描述觀察，不評定畫風通過。作者自查須註明，不冒稱獨立審核。

1. 固定相機、字型、動畫時間點、色彩空間、光源、縮放與輸出環境。先建立同倍率對照，再看原尺寸、灰階、黑色剪影和雙底透明邊。
2. 先看可辨識性、焦點、玩法警告，再看角色身份與材質，最後看風格細節。區分角色左右錯置、圖集切錯和故意變體，退回擁有該輸出的單一技能。
3. 數字證據與視覺判斷分開。可量腳點偏移、越界、色數、裁切和接縫；變動區的像素差不能直接判定品質。若以截圖比較，先重跑同一版本辨識字型和渲染差異。
4. 每項問題給出圖號、區域、影響、基準、實際結果、修正範圍和複驗方式。辨識錯誤或遮住操作先處理。沒有實際資料的項目列 NOT RUN，反例漏報時不要把整批標為通過。

需要範例時才讀[實作與驗收](references/review-form.md)。
