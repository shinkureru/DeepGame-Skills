# 玩法技能合成驗證紀錄

測試環境：Dot Cloud Linux，Python 3.12.16（標準函式庫），唯讀；原創交付檔案的相同原始內容經 stdin 執行，`-B` 禁止建立 bytecode。未連線、安裝套件或執行外部程式。此報告所述行為不等同實際引擎或產品通過；整合 Commit 由 Dot 根據測試時固定的 Git 樹補記。

| 範圍／對應 Skill | 輸入與實際結果 | 狀態 |
| --- | --- | --- |
| `game-combat-system` | `test_card_rejection_atomic`、`test_card_order_and_unique_zones`、`test_card_receipt_replay_and_conflict`：未足額拒絕不改任何欄位、合法出牌扣除資源且 ID 不重覆、同交易重播不再次扣除。 | PASS 3/3 |
| `game-inventory` | `test_inventory_refusal_and_partial_conserve`：目的 4/5、搬運 2 件；完整交易拒絕，許可部分時為 6+5（原 7+4），負值拒絕。 | PASS 1/1 |
| `game-procedural-generation` 與 `game-level-design` | `test_pcg_bounded_seeded_replay_and_route`：100 次 seed 比對、首尾及相鄰；超界拒絕；`test_pcg_key_is_one_use_and_behind_gate_is_unreachable` 排除門後才取鑰匙且不能重複拾取。 | PASS 2/2 |
| `game-quest-system` | `test_quest_deadline_boundary_and_no_double_reward`：tick 9 完成，tick 10 先到期，重送或已終止不二次發獎。 | PASS 1/1 |
| `game-balancing` | `balance_probe.py --self-test`：8 個檢查；`--seed 73 --trials 1000 --chance 0.12 --draws 7`：603/1000，模型解析值 0.5913244，Wilson [0.5723363, 0.6328754]。`--chance nan` 與 `--draws 129` 各 exit 2。 | PASS |
| `game-enemy-ai`、`game-concept-design` 之實際行為、感知及真人試玩 | 原生與真實遊玩未執行；測試原型／遊戲需另紀錄。 | NOT RUN |
| 原生 Unity／Godot／Unreal、實際瀏覽器／React／Phaser、手機及跨設備、第三方敘事 runtime 和真實多人連線 | 這些不在此合成測試驗證範圍，不能從回放推論。 | NOT RUN |

整合後重跑：
```sh
python3 -B tests/scenarios/test_gameplay_models.py -v
python3 -B skills/game-balancing/scripts/balance_probe.py --self-test
```

預期第一條 7/7、第二條 8 checks PASS；測試僅涵蓋明示的合成模型與輸入限額。
