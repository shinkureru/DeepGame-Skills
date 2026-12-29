# 敘事整合

## 小型狀態表

| 事件 | 前置 | 狀態／效果 | 重複 |
| --- | --- | --- | --- |
| offer | quest 未開始、NPC 在場 | 進入 Offered | 不再次加進度 |
| accept | Offered | Active；建立穩定目標 ID | 若 Active，回既有；不刷新 deadline |
| collect | Active、遊戲標記事件符合 | 更新目標並留下事件 ID | 不再次計數 |
| turn-in | Active、已完成 | 已提交才發獎並進 Completed，提出不可分割的提交計畫 | 不再發獎 |
| expire | 已達邏輯時間且 Active | 依原規格 Fail 或可另行開啟 | 重進與恢復後不重播已結算事件 |

先測門檻 `deadline-1、deadline、deadline+1` 及同 tick 的完成／超時先後。對內容升版：保存 `schemaVersion` 與 `contentVersion`；穩定 ID 的 rename 提供 alias，找不到目的節點時明示退出和保存已知事實，不靠當前文字猜舊版本。對已交付的保存狀態不做不可逆修寫，需保留舊檔再驗證遷移。

## 選用既有敘事工具

- [Ink v1.2.1](https://github.com/inkle/ink/releases/tag/v1.2.1)：適合分支與跨節點敘事；官方 [runtime 文件](https://github.com/inkle/ink/blob/35c63e52f1d36060930dc7ed3cfba38ea224b528/Documentation/RunningYourInk.md) 提供故事狀態序列化方法。故事 runtime state 不應當成整個遊戲狀態。版本不同要先用合成舊存檔確認。
- [Yarn Spinner Core v3.3.0](https://github.com/YarnSpinnerTool/YarnSpinner/releases/tag/v3.3.0)：適合作者編輯的節點、選項與指令；編譯器 core 可在不同宿主上組合，Unity／Godot adapter 的安裝、授權、支援版本須分開核對。先建受控命令列表，無已確認的引擎 adapter 時不假裝可直接執行。
- 想加動態對白時，先定義寫好的條件／優先級和找不到對話時的回退，避免把選擇互動變成任意程式或網路連線。未知可見狀態與缺翻譯分開測。

本文範例內容與狀態資料為原創；兩個工具未 bundled、未安裝、未執行。
