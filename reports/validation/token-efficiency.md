# 按需路由與上下文成本評估
固定修正基準 20647b7cbea2a2da2abf8fe73657792fe360aec1；Python 3.12.16；同一個 request 以三種讀取模式比較。實際檔案 UTF-8 bytes 計算（不含使用者任務、系統訊息或模型推理）。
- 無技能庫：技能額外上下文 0 bytes，非「總 Token 為零」，沒有由技能庫提供的專案流程或 gate。
- 全部 entrypoint：36 個 SKILL.md 共 80,250 bytes。若全部 references 一併讀取，再增加 44,668 bytes；原創腳本 4,183 bytes 可由工具按需執行，而非當作預載指令。
- 按需：整份 catalog metadata 24,779 bytes（這是保守估計；真正宿主可能只載入 name/description/filter），加上選中 entrypoint，不含 references；references 僅實際流程要求時另讀。
 
| 相同情境 | 無庫額外 bytes | 全部 entrypoints bytes | 路由數 | 選中 entrypoints bytes | metadata + 選中 bytes |
|---|---:|---:|---:|---:|---:|
| Phaser enemy AI，3.90.0 | 0 | 80,250 | 4 | 8,140 | 32,919 |
| React 卡牌規則、狀態、存檔、數值，19.2.0 | 0 | 80,250 | 5 | 10,179 | 34,958 |
| React 手機音訊 FPS／記憶體問題，19.2.0 | 0 | 80,250 | 5 | 11,380 | 36,159 |

重跑：python3 scripts/deepgame.py measure --request "Phaser enemy AI" --engine phaser --engine-version 3.90.0。前兩組以相同 request 列出三模式的資料讀取量；第三組同理。15 個獨立路由 fixture 與新增負向測試驗證必要 skill、排除項、版本、缺失與衝突，不代表模型完成品質比較。實際模型 Token、贈送額度、付費成本與無庫／全庫／按需的同模型盲測品質差異均 NOT MEASURED；不可從 UTF-8 bytes 推算精確 Token 或額度節省百分比。實際引擎宿主測試另見 validation。
