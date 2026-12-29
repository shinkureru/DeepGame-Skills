# 技術決策
- ADR-001：依 Agent Skills 基本規格，只有 name/description 的嚴格 YAML 子集；一級引用，按需讀取。主要 SKILL.md 上限 200 行、12 KiB 是本專案規範，非規格強制。
- ADR-002：不以每引擎大量複製技能；共用工作流程 + 已查證的引擎專屬技能 + 其餘引擎選型資料。
- ADR-003：Python 標準函式庫本機 CLI；無伺服器、外部依賴或自動執行技能腳本。
- ADR-004：預設 Private；此專案暫不授予公開再散布授權，使用者可後續決定。第三方僅引用、原創改寫、保留授權。
- ADR-005：精確結構化路由優先；未知引擎、版本衝突或模糊需求時回傳需澄清，不自動做跨引擎或超範圍修改。
- ADR-006：四個 GPT-6.2 Sol xhigh 子代理的雲端配置為唯讀；採完整原創 handoff，Dot 僅在各自無重疊 Git worktree 校驗、寫入與提交。不宣稱代理獨立直接 push。四個 reviewer 各自未審自己領域，初版問題保留並固定修正 SHA 重驗。
- ADR-007：採小型可重複模型，不為驗收另外製作四款遊戲；實際 Godot headless 只證明指定節點進出，React/Vite/Phaser/ThreeJS 工作流程仍 NOT RUN。
- ADR-008：流水線 action pin、read-only permissions、workflow_dispatch 選擇性執行；未對雲端 CI 宣稱 PASS。未知遠端權限停止，不繞過。
- ADR-009：路由保守處理 CJK 相鄰 engine 名、特定 adapter 觸發、版本字串、明確否定、比較 selector 的衝突/缺失 gate、必要工具不可用及 mobile context。它不是通用自然語言解析器，不能當作授權。
