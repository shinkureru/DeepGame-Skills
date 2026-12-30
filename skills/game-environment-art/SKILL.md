---
name: game-environment-art
description: "Paint game backgrounds and modular environment art, top-down or isometric tiles, transitions, landmarks, atmospheric depth and parallax layers. Leave navigation rules and procedural layout to gameplay skills."
---

# 場景、地形與視差背景

先拿相機邊界、地面格、角色比例、可走區、路徑、入口和 UI 遮罩。保留關卡幾何及碰撞資料。做純背景時不要求地形系統。

1. 用三層明度畫草圖，先安排主路、阻擋物、地標和休息區。把角色樣圖放在路面、門口、最亮和最暗處。焦點與角色重疊時先壓低背景細節。
2. 俯視或等距場景固定格子基底、牆高、投影和消失方向。拆地板、腳點排序物、可遮擋屋簷及上層點綴；在遮罩上標屋簷穿越與淡出條件。視差稿則分天空、遠中近景和前景，標每層可延伸範圍、相機極值與邊界補圖。
3. 圖塊按實際引擎的邊或角規則繪製直線、內外角、狹道及孤格。先排連續測試地帶，再做花紋變體。裝飾不可讓重複格看成路標。
4. 在原尺寸來回捲動，驗證相機邊緣、斜向接縫、透明邊和角色前後遮擋。不要把畫中的陰影當成碰撞。

交付分層母圖、格線／接點、代表拼接圖、遮擋表和失敗位置。沒有引擎回放就把靜態預覽和執行時驗證分開。

需要範例時才讀[實作與驗收](references/terrain-strip.md)。
