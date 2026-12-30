# 霧港掌燈人

![上排垂燈，下排提燈，每列從朝南開始依序轉向](keeper.png)

原創 2.5D 角色轉繪試作。藍綠披風和寬帽形成剪影，右手六角暖燈、左腰皮包、紅圍巾尾端用來檢查轉向。固定正交相機和場景光，每次將角色轉 45°，局部燈光跟著右手移動。模型由 [Blender 腳本](lantern.py) 建立，不需外部模型或外掛。

## 匯入

- [透明 PNG](keeper.png) 是 1536 × 384，每格 192 × 192。依序為南、西南、西、西北、北、東北、東、東南。第一列為垂燈，第二列為提燈。這是兩個關鍵姿勢，尚未加入過渡幀、曝光時間、走路或攻擊判定。
- [切片資料](keeper.json) 採左上原點、X 向右、Y 向下。每個 `rect` 依序為左、上、寬、高。`visibleLocal` 是格內非透明區外框，切片使用完整的 `rect`。腳下地面原點固定為 (96, 160.237)，不依每格的鞋底最低像素重新置中。
- 以角色自身判讀左右。正面時燈在觀眾左側，背面在右側。西北向右手被身體遮住，兩個姿勢不易分辨。若遊戲要用動作傳達危險，另加可辨識的姿勢或地面提示，避免把傷害時機綁到提燈圖。
- 初版朝西時提燈不清楚，第二版把肘和手腕往前送。最窄透明邊由 17 px 改成 16 px。此數值只描述本圖，另行驗證目標裝置的過濾與圖集外擴設定。

## 重建與查驗

下列為 Linux Bash 範例，在完整專案根目錄執行。這次使用 Blender 4.3.2、Cycles CPU、96 samples、無降噪、Godot 4.8 headless。只在獨立背景程序建立新場景，輸出到新的暫存位置。不同渲染器、硬體或版本可能產生不同位元組。

```bash
work="$(mktemp -d)"
blender -b -t 7 -noaudio --factory-startup --python-exit-code 1 \
  --python examples/fog-harbor/lantern.py -- "$work/frames"
godot --headless --path examples/godot-game \
  --script "$PWD/examples/fog-harbor/assemble.gd" -- "$work/frames" "$work/output"
```

[組圖與驗證程式](assemble.gd) 限定本例的格數、相機和方向。讀取來源，攔截空白、重複、尺寸錯誤或貼邊的格子。重讀輸出 PNG 後逐格比對所有 RGBA 位元組，建立 8 組 SpriteFrames，核對每組兩格與 JSON 回讀。輸出目錄已存在時拒絕覆寫。示範負例可以在暫存副本中用 lift-W 覆蓋 lift-E，再指定新的輸出目錄，程式應拒絕重複格。

等像素表示切片正確，作品的視覺品質和可玩性仍需在目標場景中驗收。此例只用於轉繪及素材交接，安裝任一技能均不會啟動 Blender 或 Godot。
