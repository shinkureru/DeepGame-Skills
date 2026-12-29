# Agent 03 獨立複驗

固定修復候選 `20647b7cbea2a2da2abf8fe73657792fe360aec1`；原審查 `4bbb9bf556933322f51c32815e130f3590f5afd4`。Linux Python 3.12.16／Node 24.24.0；唯讀，不寫作業檔、不執行外部來源、不打開網路或其他專案。複驗指定 GPT-6.2 Sol xhigh；實際後端遙測不可驗證。

## 原發現複驗

| ID | 具體修復與獨立重現 | 結論 |
|---|---|---|
| A03-01 | `rules.ts` 先確認非 null object／動作 type，再要求 CARD 自有鍵。對原合法 state，cast __proto__／constructor／missing、unknown type、null 五個獨立執行皆原物件回傳；無 NaN、revision 不變。 | PASS，關閉 |
| A03-02 | `parseSave` 讀取 Number.MAX_SAFE_INTEGER revision 後 turn 與 cast 都原物件回傳，無超界 revision。 | PASS，關閉 |
| A03-03 | `split_scope` 將否定子句獨立，匹配排除 ID；數據路由保留警告。原本兩句英文「Phaser enemy AI only; do not modify combat system or inventory」「React enemy AI: do not implement combat system; review only」及中文「Phaser 敵人 AI，不修改戰鬥或背包」皆選擇 NPC、引擎、生命週期、測試，不再含被排除 combat/inventory。此保護是有界關鍵詞處理，不等同通用語意模型或授權機制。 | PASS，關閉 |
| A03-04 | Python fixture 使用 jab#1、jab#2、guard#1；獨立測第二張 jab#2，保留 jab#1、guard#1，僅將 jab#2 放入 discard，總量及實例守恆；相同 jab#1 實例重複時明確拒絕。 | PASS，關閉 |
| A03-05 | Quest 分離 objective_ready 與 complete，預設未完成。獨立測初始未完成 objective、合法事件 tick 0，回傳原物件而不發獎。正常完成／到期／重播回歸同時 PASS。 | PASS，關閉 |
| 英文 data driven 路由（附帶 P3） | `React card RPG card battle ability cooldown data driven save game progression curve` 結果：balance、combat、architecture、save、React、system-testing。 | PASS |

## 實際執行

- `node --test --test-name-pattern='A[13]' examples/web-card-rpg/rules.test.mts`：A1＋A3 2/2，0 失敗；另獨立輸入探針 7/7。
- `python3 -B tests/scenarios/test_gameplay_models.py -v`：8/8 PASS（新卡牌實例測試及 incomplete quest 測試內含）。
- `python3 -B skills/game-balancing/scripts/balance_probe.py --self-test`：8 checks PASS。
- `python3 -B tests/scenarios/qa_routes.py`：15/15 PASS；額外三個否定 scope＋一個英文 positive 4/4。
- `python3 -B scripts/deepgame.py validate`：36 Skills PASS。
- `git diff --check` 額外發現另一審查者 Markdown 報告四行使用尾端兩個空白（Markdown 硬換行），不是上述程式或功能缺陷；純格式提醒。
- 獨立本次限定唯讀：A2 寫臨時檔、installer apply 寫資料、真實 React/Vite/Phaser、原生引擎、真實手機／GPU、外部工具、多人連線／真人試玩未執行，NOT RUN；不借用其他人的執行紀錄假稱本輪獨立驗證。

**GO（限此固定候選的玩法合成樣本與本次已重現之路由缺陷）。** 原 A03-01..05 均已修正並由原獨立審查者重跑，沒有本輪範圍的未修復阻擋缺陷。不推定實體環境、所有語句或產品程式相容性，不自行開始新增功能或其他範圍。
