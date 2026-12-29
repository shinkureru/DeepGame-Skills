# AI 開發工具相容性

查閱日期：2026-12-29（台灣）。「Native Support」是官方文件支持該載入模式，不代表本專案已在對應客戶端執行驗收。每次僅安裝必要技能；不要同名複製到多個位置。使用本庫工具時以使用者核准的專案內目的地先 dry run，再人工檢查；不寫家目錄、agent 全域設定或其他專案。

| 工具／表面 | 支援分類 | 專案級位置及啟用方式 | 本庫驗證 |
|---|---|---|---|
| Codex CLI／IDE | Native Support | [`.agents/skills/<id>/SKILL.md`](https://learn.chatgpt.com/docs/build-skills)，由工作目錄沿 repo 根查閱；必要時顯式 `$game-skill-router` | Linux CLI 0.172.0-alpha.2 的 skills/list 辨識 36/36，模型執行 NOT RUN。[驗證範圍](../../reports/validation/router-1.0.1.md) |
| ChatGPT 桌面／Web／手機的 skills | Native Support 或 Adapter Required（依表面） | [桌面 standalone；Web/手機以 plugin 分發](https://learn.chatgpt.com/docs/build-skills)；本 ZIP 不是已發布 plugin | NOT RUN；無 plugin 安裝或任何平台權限變更 |
| Claude Code | Native Support | [`.claude/skills/<id>/SKILL.md`](https://code.claude.com/docs/en/skills)，顯式 `/game-skill-router`；cloud、monorepo、worktree 注意作用域 | NOT RUN；不要求 hooks、fork、動態命令 |
| GitHub Copilot CLI／cloud／IDE | Native Support（各 surface 版本、政策有差） | [`.github/skills`、`.claude/skills` 或 `.agents/skills`](https://docs.github.com/en/copilot/concepts/customizations/agent-skills)；[CLI 支援 reload](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-skills) | NOT RUN；不把本機技能宣稱可由雲端自動讀取 |
| Cursor / Grok Build Agents Window | Native Support（現行文件） | [原 Cursor 文件轉往 Grok Build](https://docs.grok.com/build/agents-window/skills)；文檔列 `.cursor/skills`、`.agents/skills`，遠端和 TUI 的作用域另查 | NOT RUN；不聲稱每個舊 Cursor 版本相容 |
| Gemini CLI | Native Support | [`.gemini/skills` 或 `.agents/skills`](https://geminicli.com/docs/cli/skills/)；同層 alias precedence，尊重信任與啟用確認 | NOT RUN；不自動同意技能安裝 |
| OpenCode | Native Support | [`.opencode/skills`；兼容 `.agents/skills` 或 `.claude/skills`](https://opencode.ai/docs/skills/) | NOT RUN；不預載 MCP 或腳本 |
| 一般 Git／非技能宿主 | Manual Integration | 讀 catalog，明確選用相關 SKILL.md；只有按需讀取其 references | 部署平台功能 NOT APPLICABLE；本地 CLI 結果另見報告 |
| 未查證的 agents／自動掛入遠端全域設定 | NOT TESTED／Unsupported（本庫未提供自動裝置層整合） | 使用者可按宿主標準手動另驗證，不把現有軟體偵測成授權 | NOT RUN |

較新 Codex CLI 官方文件指出自 0.176.0 起初始清單預設省略 description；因本機探測為更舊版本，此差異僅作升級／顯式選擇提醒，不宣稱本次已在新版本驗證。所有行為應以實際版本及工作區信任設定為準。
