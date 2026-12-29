---
name: game-godot
description: "Implement or debug Godot 4 scenes, nodes, signals, input and physics callbacks, scene lifetimes, and export readiness."
---

# Godot 4 遊戲實作

## 適用與前置
Godot 場景、節點、訊號、物理或匯出準備。先查 `project.godot`、引擎版本、GDScript 或 .NET、renderer 與目標平台。3.x 依該版本文件，不搬 4.x API。

## 流程
1. 先找實際 scene tree、既有 Input Map 和資源引用。場景區域擁有者管理短期狀態；AutoLoad 只放真正跨場景共享責任，保留可重置的會話。
2. 用 `_physics_process` 處理 fixed tick 物理，用 `_process` 做畫面更新；避免在兩個 callback 同時更新同一位置。直接設定 transform 前先辨識 CharacterBody、RigidBody 或動畫的控制責任。
3. 在進出場景對稱處理外部 signal、timer、Tween、輸入與異步工作；查節點何時 ready，換 scene 後不得接回舊引用。區分 `queue_free` 和單純離開 SceneTree。
4. 可保存設定按 `res://`（專案資源）與 `user://`（宿主可寫）分離；不要把讀檔資料直接變成可執行資源。匯出先核對專案 preset、相符 export templates、平台 SDK 與 Build 目錄；缺工具列阻擋，不自動安裝。

## 驗收與停止
對指定版本做一個 scene 進入、移動或互動、Pause、切出再進；核對訊號與節點數。可用 editor 時測實際播放；若要用 headless，查 [CLI](https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html) 並區分成功載入與實際畫面／匯出。未運行目標機標 NOT RUN。

參考：[Godot 4.8 Process](https://docs.godotengine.org/en/4.8/tutorials/scripting/idle_and_physics_processing.html)、[SceneTree](https://docs.godotengine.org/en/4.8/tutorials/scripting/scene_tree.html)。
