---
name: game-independent-audit
description: "Independently review game changes and skills for scope, behavioral integrity, lifecycle, provenance, and security before integration. Use for code or package acceptance, not self-approval or intrusive security testing."
---

# 獨立遊戲與技能審查

## 適用與排除
驗證候選遊戲改動、技能包、資料遷移或發行候選，不替代原作者的開發驗證。僅做授權的唯讀審查與本機合成測試。不開發利用手法，不執行未知第三方程式、不接觸真實私人資料、不寫正式環境。

## 前置
確認固定 base/head SHA、授權規格、引擎／裝置、審查者與作者分離、回歸命令。只有數量的測試報告不算可追溯證據。保留原始報告與修正複驗。

## 執行
1. 查看 diff、目錄所有權、依賴與收錄的資產；規格外變更、缺少回滾、未提及安全邊界，記風險與位置。
2. 用合成／暫存資料重跑授權的最小重現，再跑受影響核心回歸。對新舊存檔、可重播、輸入邊界、生命週期、場景進出、取消和失敗保護分開驗證。
3. 審查技能時讀 frontmatter、適用／不適用、依賴、參考導航與 stop gate；檢查外部指令、腳本、隱藏檔、未經批准的資源、工具或網路資料流。未知或授權不清的東西只引用，不導入。
4. 檢查 packaging：從固定提交重包、檔案 allowlist、必要授權、解包後可執行、比對雜湊。別把擁有 checksum 當足以證明來源；重新取得的版本須有獨立可信的版本／雜湊參考。
5. 逐項寫嚴重度、預期、實際、最小重跑、檔案行號、SHA、環境、建議與狀態。阻擋缺陷修完再用獨立或可追溯重跑複驗；未跑到的層級不得被另一個測試洗成 PASS。

## 常見錯誤
只看作者結果、混用不同 SHA 的 log、未測到的真實裝置標為通過、把嘗試安裝第三方資源當成審查、因付費或雲端操作無法完成便擴權。

## 驗證與停止
release gate 必須指出哪些證據證明哪些結論。阻擋缺陷仍在時給 NO-GO／RC；沒有實機時明示有條件的範圍。只交結果與必要修正，不無限加輪。需要檢查清單時才讀 [第三方技能審查](references/supply-chain.md)。
