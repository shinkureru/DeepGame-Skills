# Atlas 格式與匯入參考

- **固定 sheet。** 等格像素動畫記錄 frameWidth／frameHeight、column、margin、spacing、起始 frame、padding。原點不一致先在母檔校正，而非改 collider 貼齊每一幀。
- **Packed atlas。** 記原始 frame bounds、packing rectangle／page、trim、rotated。版本固定，變更打包序不改 frame ID。未支援每幀時間的格式用獨立 clip metadata。
- **Phaser 3.90.0。** 按資料格式用 LoaderPlugin 的 spritesheet、atlas 或 aseprite；只在 texture 載入後建立 AnimationManager 動畫。全遊戲共享的 texture／animation key 不是每個 Scene 專有；Phaser 4 另查目標版。
- **PixiJS 8。** Spritesheet 及 AnimatedSprite 是呈現；數值時序仍由 simulation 驅動。不可讓個別角色銷毀共享 Texture。
- **Unity 6000.0。** 依 Sprite Atlas 的平台壓縮、padding 和 rotation 設定測實機；Canvas UI 是否可旋轉依官方設定與畫面驗證。
- **工具邊界。** Aseprite 正版程式採 EULA，並非目前 GPL 版；LibreSprite 是最後 GPLv2 commit 分支，不能假定 CLI、JSON、layer 特性相同。只用專案已許可的工具，不隨 Skill 分發二進位。

來源：[Aseprite CLI](https://aseprite.org/docs/cli/) · [LibreSprite](https://github.com/LibreSprite/LibreSprite) · [Phaser 3.90.0 Loader](https://phaser.io/oss/docs/api-documentation/3.90.0/class/loader-loaderplugin) · [Phaser 3.90.0 Animation Manager](https://phaser.io/oss/docs/api-documentation/3.90.0/class/animations-animationmanager) · [PixiJS 8 Spritesheet](https://pixijs.download/release/docs/assets.Spritesheet.html) · [Unity 6 Sprite Atlas](https://docs.unity.com/en-us/engine/6000.0/manual/unity2d/sprite/atlas)。
