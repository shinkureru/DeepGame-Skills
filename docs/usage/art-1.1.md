# 用自然語句交付美術工作

先描述要拿到的畫面、用途和不能變動的地方。已有遊戲時，沿用專案裡的母圖、投影和尺寸。只有看不到關鍵資料、權限或技術條件會阻擋製作時才需要補問。完整分工見[手動路由](../../skills/game-skill-router/references/manual-routing.md)。

## 按成果挑工作

| 你可以直接說 | 美術負責人 | 交付與檢查 |
|---|---|---|
| 幫我設計一個俯視角 2.5D 遊戲角色 | [角色](../../skills/game-character-art/SKILL.md) | 正側背、主手、腳點、遊戲視角剪影 |
| 幫我設計遊戲角色、怪物和場景，統一美術風格 | [美術指導](../../skills/game-art-direction/SKILL.md)＋角色＋[場景](../../skills/game-environment-art/SKILL.md) | 先定同一機位、光向和色票，再做人物和街景的等比例對照 |
| 幫我設計一套卡牌插畫 | [卡牌](../../skills/game-card-art/SKILL.md) | 無字原圖、裁切焦點、手牌扇形預覽 |
| 幫我把武器做成 32×32 像素圖示 | [道具](../../skills/game-item-art/SKILL.md)＋[像素](../../skills/game-pixel-art/SKILL.md) | 道具決定輪廓，像素流程處理色階與斜線。共用一張母圖 |
| 繪製無縫貼圖和手繪材質 | [材質](../../skills/game-material-art/SKILL.md) | 連續平鋪、同光源對照、貼圖通道紀錄 |
| Steam 商店封面，不發布 | [主視覺](../../skills/game-key-art/SKILL.md) | 多比例構圖、獨立標誌、安全區與模板日期 |
| 只檢查角色立繪和卡牌插畫的畫風一致性 | [美術驗收](../../skills/game-art-review/SKILL.md) | 只列基準、問題、影響與複驗條件，不改圖 |

## 實例一　同一句話出現卡牌、圖示和傷害

- 「卡牌技能插畫，畫中毒扣血的那一瞬間」只需要畫出可辨識的瞬間。不要改扣血程式。
- 「卡牌技能圖示」由道具圖示負責。「做一套卡框」只選 UI。若兩者都要，先鎖圖示可用範圍再落版。
- 「卡牌插畫和傷害計算」同時選插畫、戰鬥與系統測試。分開提交畫面和規則的證據。
- 「只有卡牌」缺少具體交付物。先查專案上下文，不預載所有技能。

## 實例二　從一張角色圖走到遊戲素材

以[霧港掌燈人](../../examples/fog-harbor/README.md)為例。角色流程固定帽檐、握點和皮包。3D 流程建立幾何並固定投影。動畫流程檢查關鍵姿勢和遮擋。精靈圖流程組圖、切片、回讀。最後比對雙底與縮圖。若只要角色造型，做到母圖就能交付。

- 有些動作只需幾個關鍵姿勢。需要後跳回待機時，另畫支撐腳與落地的重心轉移，先驗原速，之後再補幀。
- 角色、動畫、圖集、特效及 UI 只維護自己的輸出。預警、命中和後效不能替代遊戲判定。AI 生圖取決於宿主已有且獲准的工具，安裝規範不會啟用生圖服務。
- 若驗收發現主手錯置，先查母圖和鏡射。腳點不穩先查裁邊。卡框遮住主體先確認實際遮罩。每個問題交單一負責人處理，複驗沿用同一基準。

## 本機檢查

```sh
python3 scripts/deepgame.py list --category art
python3 scripts/deepgame.py route --request "畫一個像素風角色"
python3 scripts/deepgame.py route --request "卡牌技能圖示與卡牌插畫"
python3 scripts/deepgame.py route --request "檢查畫風一致性" --scope read-only
python3 scripts/deepgame.py route --request "卡牌插畫" --installed /path/to/project/.agents/skills
```

最後一行改填目標專案已有的技能目錄。選中技能缺入口會列入 `missing`。若入口存在，但該版本預期的檔案內容有異或缺少配套檔案，回傳 `blocked`，先核對差異。已確認有衝突時可傳 `--conflict game-card-art`。路由只核對指定目錄的預期檔案，其他位置的套件、同名別名及主機自動選擇仍需另查。安裝器遇到非本庫管理或本機已修改的目錄會拒絕覆寫。

CLI 使用有限的觸發詞和情境規則，會漏掉部分說法。混合任務過多時按交付物切開，保留使用者的禁讀和唯讀限制。可用工具與最終授權以實際環境為準。
