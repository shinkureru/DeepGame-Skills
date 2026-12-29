---
name: game-save-system
description: "Implement or review game saves, save schemas, checkpoint ownership, version migrations, corrupt-save recovery, and atomic persistence."
---

# 存檔、版本與復原

## 適用與前置
新增存檔／讀檔、版本遷移、毀損或寫入失敗。先查宿主儲存介面、既有格式、上限及同時寫入的可能；不負責雲端同步、帳號或密碼學設計。

## 流程
1. 選穩定 ID、schema version、revision、必要時含 seed。只序列化快照，不存執行時指標、UI 參照與可執行內容。先限大小、檢查版本及欄位，再建立狀態。
2. 逐版純遷移並驗證，保留原始快照。未知新版本或毀損時受控失敗，不用空白存檔覆蓋原資料。
3. 用單一 writer 或 revision 防舊結果覆蓋新資料。檔案系統只在宿主支持且同一檔案系統時考慮暫存寫入與原子替換；rename 不保證斷電耐久。瀏覽器多筆資料用同一 IndexedDB 交易；等待交易完成而非單次請求成功。獨立 localStorage 寫入不構成跨鍵交易。
4. 規劃受控存檔時機、節流及錯誤回報。成功前 UI 不說已儲存；背景通知不能保證有時間等待非同步寫入。

## 驗收與停止
測首次存讀、舊版本逐步遷移、未知版本、缺欄、截斷、配額／權限錯誤、revision 衝突及中止後重開。每次失敗保留最後有效快照。只用合成資料；斷電、跨平台及真實耐久未測標 NOT RUN。
