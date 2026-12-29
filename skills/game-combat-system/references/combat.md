# 戰鬥規則

## 可裁決的最小契約

一個提案：先抵銷固定防禦，再施加 0–100% 合法減傷，最後向下取整並鉗制到非負；定義護盾先消耗，真實扣除的 HP 不能超過當前 HP。例如 15 基礎傷害、4 防禦、25% 減傷 → floor(11×0.75)=8；3 護盾先耗完，再扣最多 5 HP。這只是測試 fixture，不是固定最佳公式。若遊戲要最少 1 傷害，無敵或免疫仍需要具名特例。建議固定比例的計算單位；有符號與大型數值須先界定是否可能溢位。

| 類型 | 規則邊界 |
| --- | --- |
| 即時、ARPG、動作 | 遊戲時間決定有效窗；動畫通知可提示 VFX，不可再生同一次傷害 |
| 回合、SRPG | 明定每回合、每個 actor、每輪的「到期」分界 |
| 卡牌 | 每張實例同時只在 draw/hand/discard/exhaust/resolve 的一個；耗費與搬移在失敗時都不提交；明定空牌堆、索敵、同時觸發 |
| 多人合作 | 預測顯示與權威結果分離，當前事件 ID 重送只發一次擁有權變更 |

卡牌最小重播：準備 6 個不同 ID 的牌、起始三抽、消耗、結算後移到棄牌堆、耗盡時才合規重洗、勝利後才有增發；記錄 action sequence 和各 zone。資料驅動的效果只允許預先定義的操作碼，不執行來自卡面文案或檔案的程式。測試每一個步驟 uniqueness，總量僅在被授權生成／銷毀改變；範圍外效果與無效消耗不應被扣除。

### 何時用成熟工具

- [Epic Gameplay Effects（UE 5.9 文件）](https://dev.epicgames.com/documentation/en-us/unreal-engine/gameplay-effects-for-the-gameplay-ability-system-in-unreal-engine)：已用 GAS 時先查 Duration、Modifiers、Stacking 和標籤。以專案安裝版本為準；不假設現有 reducer 能平移。
- [boardgame.io phase、turn 與 stage](https://boardgame.io/documentation/phases.html)：只能當已存在的回合序列參考；原型沒有框架就先以小核心規則及只讀顯示來驗證。不因一條回合路徑安裝新網路依賴。
- [Wesnoth UnitTypeWML](https://wiki.wesnoth.org/UnitWML)：資料驅動角色、攻擊和進階的現成參考，不移植 GPL 型定義或遊戲資產。
