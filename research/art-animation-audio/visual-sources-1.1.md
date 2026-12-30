# 遊戲美術製作研究與取捨

2026-12-30，台灣。範圍含 17 個版本固定的公開技能庫，以及 43 份工作室案例、教學與規格。另查技能平台作交叉比較。專案星數、平台安裝量和工作室實例回答不同問題，未相加排名。採樣會受搜尋排序、快取和可讀內容限制。

## 選擇方法

先列三個實務需求，包含俯視角色、角色與場景共用風格、整組卡牌插畫。再沿製作流程核對交付檔、誰能改哪一層、出錯的後果和能否驗收。具獨立產物或明確操作邊界的缺口才建立新技能。已有責任者就補原流程。概念可用但一次要求整套安裝、外部服務、供應商金鑰或額外權限的方案只作比較。

| 觀察 | 採用決策 | 主要驗收 |
|---|---|---|
| 畫風、角色與場景會共用光向、比例與鏡位 | 定調者維護一份規範，角色與場景各自交圖 | 同鏡位疊圖、檢查地形和遮擋 |
| 卡牌插畫、卡框、技能圖示及傷害共享名詞 | 分成插畫、UI、道具圖示、戰鬥四種輸出 | 遮罩裁切與路由集合分別檢查 |
| 像素畫和貼圖都有製作限制，圖集打包是另一個交付點 | 新增像素與材質製作，沿用圖集、3D 匯入和動畫 | 色塊、通道、腳點、切片回讀 |
| 商店封面需要多比例重排 | 新增主視覺，不綁發布 | 實際平台模板與縮圖 |
| 原作者與驗收者可能都改同一份圖 | 新增唯讀審查，標明自查或獨立審查 | 回報圖號、問題區、證據及退回對象 |

## 技能平台

[skills.sh](https://www.skills.sh/) 頁面最後一次取樣列出的 Installs 如下。平台數值會變動，同輪重查也曾出現快取差異。未將這些數字當作獨立用戶數或成功率。

| 技能 | Installs | 觀察重點 |
|---|---:|---|
| [create-game-assets](https://www.skills.sh/gamedev-skills/awesome-gamedev-agent-skills/create-game-assets) | 39.3K | 遊戲資產的樣本與批次 |
| [canvas-design](https://www.skills.sh/anthropics/skills/canvas-design) | 163.0K | 構圖和資訊層級 |
| [imagegen](https://www.skills.sh/openai/skills/imagegen) | 7.8K | 生成與區域修改 |
| [generate2dsprite](https://www.skills.sh/0x0funky/agent-sprite-forge/generate2dsprite) | 707 | 角色多方向 |
| [generate2dmap](https://www.skills.sh/0x0funky/agent-sprite-forge/generate2dmap) | 575 | 地圖拆層 |
| [pixelcore](https://www.skills.sh/xikhar/pixelcore/pixelcore) | 3.6K | 原生尺寸與限色 |

另以 [SkillsMP](https://skillsmp.com/) 和 [ClawHub](https://clawhub.ai/yzfly/skills/pixel-sprite) 搜尋像素、地圖和動畫相關候選。僅有索引或缺版本證據者未列入下表。平台標章不能代替原始碼與素材權利檢查。

## 公開技能來源與淘汰紀錄

名稱連到固定提交的技能入口。星數、Fork 數及最後推送日期取自 GitHub 儲存庫資料，非個別技能評分。授權欄預設採倉庫標記。標有連結的兩項另查該技能目錄的 LICENSE.txt。未逐檔審核外部套件，未複製外部技能、腳本、字型或素材。未執行外來程式、安裝服務或傳送專案素材。

| 儲存庫與固定入口 | Stars | Forks | 推送日期 | 授權 | 採用與排除 |
|---|---:|---:|---|---|---|
| [anthropics/skills](https://github.com/anthropics/skills/blob/719bc4d770751e89b8937629f83a2f87bcdef070/skills/canvas-design/SKILL.md) | 213,508 | 24,907 | 2026-12-22 | [Apache-2.0，限此技能](https://github.com/anthropics/skills/blob/719bc4d770751e89b8937629f83a2f87bcdef070/skills/canvas-design/LICENSE.txt) | 採版面層級、留白與二次精修。無海報產生器或字體包。 |
| [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/blob/c5bf3c9af7498dd38ffc0cf74b3c244208d42ea6/.claude/skills/design-system/SKILL.md) | 175,768 | 18,183 | 2026-12-29 | MIT | 借鏡色彩的語意分層。通用前端元件與遊戲 HUD 分開。 |
| [openai/skills](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.system/imagegen/SKILL.md) | 30,897 | 2,232 | 2026-10-28 | [Apache-2.0，限此技能](https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.system/imagegen/LICENSE.txt) | 分開新作和指定區域修改，無自動服務切換或金鑰讀取。 |
| [JimLiu/baoyu-skills](https://github.com/JimLiu/baoyu-skills/blob/bf1ff076e25f8da4a339eb1c8cf03361fea5ea4c/skills/baoyu-image-gen/SKILL.md) | 28,824 | 3,118 | 2026-11-20 | MIT | 僅比對多供應商設定風險，不匯入偏好檔或金鑰。 |
| [gamedev-skills/awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills/blob/07bce98d05ba2a91b191a1e5fc543d9ea53dc6d1/skills/disciplines/create-game-assets/SKILL.md) | 19,258 | 2,090 | 2026-12-27 | Apache-2.0 | 主參考。把定調、樣本、批次、驗收分開。略過重疊的整庫路由及腳本。 |
| [google-labs-code/stitch-skills](https://github.com/google-labs-code/stitch-skills/blob/5f0a59a4b58fd4e1eac60b95447bfb8005412902/plugins/stitch-utilities/skills/design-md/SKILL.md) | 19,159 | 1,668 | 2026-12-22 | Apache-2.0 | 採既有視覺規則整理的觀念，不啟用網站資料擷取。 |
| [0x0funky/agent-sprite-forge](https://github.com/0x0funky/agent-sprite-forge/blob/b04eff2879d7197150dc0cc62ced638d3f0ddeb8/skills/generate2dsprite/SKILL.md) | 12,964 | 1,070 | 2026-12-29 | MIT | 主參考。分離角色母圖、動作、地圖層。保留原遊戲的相機，不啟動供應商 API。 |
| [scenario-labs/skills](https://github.com/scenario-labs/skills/blob/97d5988ceb54d6d29fce919bb1e3b199cd93c7f8/skills/scenario-game-assets/SKILL.md) | 6,203 | 565 | 2026-12-29 | MIT | 參考同一組道具的風格檢驗。專屬 MCP、計費與上傳均未啟用。 |
| [xikhar/pixelcore](https://github.com/xikhar/pixelcore/blob/d136d716ee02b6f2df9df9ccdcaea386108ba0e3/skills/pixelcore/SKILL.md) | 3,957 | 307 | 2026-12-27 | MIT | 主參考。色塊、圖層、光照與限色分開驗證。未引進 Node 執行器。 |
| [Sunghwan0112/spritecast](https://github.com/Sunghwan0112/spritecast/blob/61a1a79ccd6b946ad5f812721c919d43fe72e7d1/skills/spritecast/SKILL.md) | 704 | 80 | 2026-12-20 | MIT | 借鏡同視角導引及小尺寸驗收，未使用付費圖像步驟。 |
| [majidmanzarpour/blender-game-skills](https://github.com/majidmanzarpour/blender-game-skills/blob/f5a1a73aad4a75911185df76dcafd60b1a506c6d/skills/blender-image-to-3d/SKILL.md) | 392 | 47 | 2026-12-03 | MIT | 採同機位輪廓比對。未連 MCP 或執行任意 Blender 腳本。 |
| [Gamezxz/pixel-art-studio](https://github.com/Gamezxz/pixel-art-studio/blob/f8c246635c4621a6c2b427833149afdc3dc3c719/SKILL.md) | 159 | 19 | 2026-07-11 | MIT | 參考原生解析度與色數預算，不執行外部 Python。 |
| [AlterLab-IEU/AlterLab_GameForge](https://github.com/AlterLab-IEU/AlterLab_GameForge/blob/7e42ca54b50f9a03a3fd78e1f55b370e67796e02/skills/agents/game-art-director/SKILL.md) | 71 | 7 | 2026-12-11 | MIT | 僅比較美術指導的責任範圍，不導入跨角色總調度。 |
| [Xyloforge/claude-game-skills](https://github.com/Xyloforge/claude-game-skills/blob/e5ef9c2359c6b04d28d4f4e09933169a6f249cf6/skills/game-asset-pipeline/SKILL.md) | 12 | 6 | 2026-12-17 | MIT | 拒絕同名 game-asset-pipeline。範圍包含聲音與整批產出，交付物跨越現有多個技能。 |
| [layerai/skills](https://github.com/layerai/skills/blob/6508cda298a395bd1bc488427977852e52ad2013/plugins/layer/skills/layer-art-direction/SKILL.md) | 12 | 3 | 2026-12-23 | MIT | 採一次只改一個風格變因，跳過平台工作流。 |
| [Sprite-Fusion/spritefusion-skills](https://github.com/Sprite-Fusion/spritefusion-skills/blob/400ba200a66b8f0dfce802314e5af80b8d8c50d7/skills/spritefusion-style-consistency/SKILL.md) | 10 | 1 | 2026-12-19 | MIT | 區分保留角色和沿用風格，無 Sprite Fusion 連線。 |
| [fabriciof807/pixel-art-skills](https://github.com/fabriciof807/pixel-art-skills/blob/81882d1aa8c3f59a7d891e827aefa825c269416b/skills/pixel-art-camera-lighting/SKILL.md) | 0 | 0 | 2026-11-16 | MIT | 補充固定機位與色階的案例。沒有星數背書，不套用固定角度。 |

## 43 份製作方法、案例與規格

下列資料來自 26 個主機名稱，合併 www 前綴。僅讀到介紹或摘要的項目只用於選題。社群經驗供試作使用，格式和平台要求仍以目標版本的官方規格為準。每列最後一欄是本庫的應用決定。

### 美術方向與角色

| 來源 | 可用方法或限制 | 應用 |
|---|---|---|
| [Riot](https://www.leagueoflegends.com/en-us/news/dev/clarity-in-league/) | 角色剪影、技能優先順序、視覺噪音 | 畫風頁與轉面表 |
| [GDC · Night School](https://gdcvault.com/play/1026383/The-Art-of-Afterparty-The) | 從敘事背景推導畫風。僅採摘要 | 畫風頁與轉面表 |
| [GDC · Guerrilla](https://www.gdcvault.com/play/1023575/art-direction-bootcamp-guerrilla-games) | 分階段交付資產。僅採摘要 | 畫風頁與轉面表 |
| [ArtStation Learning](https://magazine.artstation.com/2023/04/building-original-character/) | 從原創角色提案交接至不同工種。僅用課程介紹 | 畫風頁與轉面表 |
| [Sucker Punch](https://blog.playstation.com/2020/10/26/from-brush-to-blade-the-concept-art-process-behind-ghost-of-tsushima/) | 角色服裝與環境配色在世界觀中的共通語言 | 畫風頁與轉面表 |

### 場景與地圖

| 來源 | 可用方法或限制 | 應用 |
|---|---|---|
| [Godot](https://docs.godotengine.org/en/stable/tutorials/2d/using_tilesets.html) | 圖塊替代、地形、碰撞資料獨立驗證 | 地形驗收帶與背景分層 |
| [Tiled](https://docs.mapeditor.org/en/latest/manual/terrain/) | 邊與角的拼接案例 | 地形驗收帶與背景分層 |
| [Tiled](https://docs.mapeditor.org/en/stable/reference/json-map-format/) | 區分圖層偏移和視差欄位 | 地形驗收帶與背景分層 |
| [80 Level](https://80.lv/articles/working-on-lighting-and-composition-for-a-night-scene) | 夜景以主要光源安排視線，留意次亮區 | 地形驗收帶與背景分層 |

### 卡牌與裝備

| 來源 | 可用方法或限制 | 應用 |
|---|---|---|
| [Wizards](https://magic.wizards.com/en/news/making-magic/you-make-card-4-art-descriptions-2013-06-17) | 以一次動作和情緒寫單張卡的畫面委託稿 | 裁切、物件特徵與署名 |
| [Wizards](https://magic.wizards.com/en/news/making-magic/only-murders-that-were-building-part-1) | 整組卡片共用構圖條件，個別主體仍有辨識點 | 裁切、物件特徵與署名 |
| [ArtStation](https://magazine.artstation.com/2018/08/ww-pd/) | 同一世界觀下的物件變體與用途 | 裁切、物件特徵與署名 |
| [ArtStation](https://magazine.artstation.com/2019/04/feudal-japan-challenge-prop-art-winners-interview/) | 從製作限制與材質反推道具的構造 | 裁切、物件特徵與署名 |
| [Game-icons.net](https://game-icons.net/faq.html) | 逐個記錄圖示作者、來源與署名條件。未下載素材 | 裁切、物件特徵與署名 |
| [80 Level](https://80.lv/articles/artist-explores-hand-painted-texturing-with-a-stylized-weapon-prop-made-in-3dcoat) | 手繪武器表面與磨損位置。僅採案例介紹 | 裁切、物件特徵與署名 |

### 介面與宣傳

| 來源 | 可用方法或限制 | 應用 |
|---|---|---|
| [Xbox XAG 102](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/102) | 互動物件與背景的對比要在遊戲內驗證 | 卡框、操作與多比例變體 |
| [Unity 2018.4](https://docs.unity3d.com/cn/2018.4/Manual/9SliceSprites.html) | 九宮格角落與邊線伸縮。只取概念 | 卡框、操作與多比例變體 |
| [itch.io](https://itch.io/docs/creators/quality-guidelines) | 封面和實機截圖的角色分工 | 卡框、操作與多比例變體 |
| [Steamworks](https://partner.steamgames.com/doc/store/assets/standard) | 商店小縮圖中的標誌辨識 | 卡框、操作與多比例變體 |
| [Steamworks](https://partner.steamgames.com/doc/store/assets/libraryassets?l=english&language=english) | 遊戲庫橫幅安全區及獨立標誌 | 卡框、操作與多比例變體 |

### 像素與圖集

| 來源 | 可用方法或限制 | 應用 |
|---|---|---|
| [Aseprite](https://aseprite.org/docs/slices/) | 切片基準點、中心區域 | 原生解析度和格內座標 |
| [Aseprite](https://aseprite.org/docs/sprite-sheet/) | 幀排列和圖集交付 | 原生解析度和格內座標 |
| [Pixel Joint](https://pixeljoint.com/forum/printer_friendly_posts.asp?TID=11299) | 色塊、斜邊階梯、色帶與抖色辨認 | 原生解析度和格內座標 |
| [Pixelorama](https://pixelorama.org/user_manual/user_interface/timeline/) | 時間軸、標籤與循環預覽 | 原生解析度和格內座標 |
| [Aseprite](https://aseprite.org/api/command/ExportSpriteSheet) | trim 與匯出參數分開記錄 | 原生解析度和格內座標 |
| [Unity](https://docs.unity3d.com/kr/current/ScriptReference/U2D.SpriteAtlasPackingSettings.html) | 打包邊距與邊緣擴張 | 原生解析度和格內座標 |

### 動作、特效與骨架

| 來源 | 可用方法或限制 | 應用 |
|---|---|---|
| [Animation Mentor](https://www.animationmentor.com/blog/tutorial-12-principles-of-animation/) | 預備、主動作、跟隨的時間關係 | 關鍵姿勢、接觸點與警示層 |
| [Spine](https://en.esotericsoftware.com/spine-weights) | 用極端姿勢測試網格權重 | 關鍵姿勢、接觸點與警示層 |
| [Spine](https://en.esotericsoftware.com/spine-slots) | 依插槽排序驗證換手與遮擋 | 關鍵姿勢、接觸點與警示層 |
| [Godot](https://docs.godotengine.org/en/stable/tutorials/2d/2d_sprite_animation.html?highlight=sprite) | 以獨立幀及圖集回放動畫 | 關鍵姿勢、接觸點與警示層 |
| [Krita](https://docs.krita.org/en/reference_manual/dockers/onion_skin.html) | 用洋蔥皮比較相鄰姿勢 | 關鍵姿勢、接觸點與警示層 |
| [Krita](https://docs.krita.org/en/user_manual/animation.html?highlight=frames+per+second) | 先主姿勢再補幀，分離背景與角色層 | 關鍵姿勢、接觸點與警示層 |
| [Godot](https://docs.godotengine.org/en/stable/classes/class_gpuparticles2d.html?highlight=GPUParticles2D) | 粒子數量、時間與可見區域的驗收 | 關鍵姿勢、接觸點與警示層 |
| [RealTimeVFX](https://realtimevfx.com/t/gdc-2023-vfx-roundtable-discussion-notes/23367) | 模組化效果的測試案例。社群紀錄 | 關鍵姿勢、接觸點與警示層 |

### 材質、匯入與預算

| 來源 | 可用方法或限制 | 應用 |
|---|---|---|
| [Khronos](https://github.khronos.org/glTF-Tutorials/gltfTutorial/gltfTutorial_010_Materials.html) | 材質和模型、貼圖的責任劃分 | 通道證明、回讀與記憶體 |
| [Khronos](https://github.khronos.org/glTF-Tutorials/gltfTutorial/gltfTutorial_014_AdvancedMaterial.html) | 材質參數如何連到貼圖 | 通道證明、回讀與記憶體 |
| [Adobe Modeler](https://helpx.adobe.com/substance-3d-modeler/desktop/export-mode/export-settings-by-application.html) | 依目標選匯出預設，再回讀核對 | 通道證明、回讀與記憶體 |
| [Android Developers](https://developer.android.com/games/optimize/textures) | mipmap、過濾與記憶體取捨 | 通道證明、回讀與記憶體 |
| [Khronos glTF 2.0](https://raw.githubusercontent.com/KhronosGroup/glTF/main/specification/2.0/Specification.adoc) | 金屬、粗糙與遮蔽各通道和資料色彩空間 | 通道證明、回讀與記憶體 |
| [Godot](https://docs.godotengine.org/en/stable/tutorials/assets_pipeline/importing_images.html) | 辨別 2D、3D 壓縮與縮小預覽的差異 | 通道證明、回讀與記憶體 |

### 修稿、AI 交接與審查

| 來源 | 可用方法或限制 | 應用 |
|---|---|---|
| [ComfyUI](https://docs.comfy.org/basic-concepts/workflow) | 保留流程版本和輸入對應。未載入工作流 | 保留區與可比較畫面 |
| [Krita](https://docs.krita.org/en/reference_manual/layers_and_masks/transparency_masks.html) | 透明遮罩與無損修稿 | 保留區與可比較畫面 |
| [Playwright](https://playwright.dev/docs/test-snapshots) | 固定執行環境後比較截圖 | 保留區與可比較畫面 |

[實作分工與使用範例](../../docs/usage/art-1.1.md) · [可重建的八方向樣本](../../examples/fog-harbor/README.md) · [驗證紀錄](../../reports/validation/art-1.1.md)
