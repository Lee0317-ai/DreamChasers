# T305：休闲风牌局界面接入

- 负责人：Lee
- 状态：已完成（本地预览，未发布）
- 验收：[T305 完成记录](../../completion/2026-11-20-task-305-casual-board.md)。
- 目标：将已确认的牌局设计接入真实场景，复用当前局的动作、道具、牌河、记牌器和 Boss 进度。
- 主要文件范围：正式 Cocos 的 GameSceneController、PortraitLayout、ComboBarBinder、SlotLayerBinder、MeldRiverLayerBinder，及相关 shared 测试、任务和模块记录。
- 禁止修改：牌山生成、关卡、规则、存档、音画反馈、局外和结算 UI、其他任务改动、发布包。不提交或推送。
- 步骤：先以布局和现场行为测试确认旧状；接入底部工具、手牌和备用槽、明牌和牌河、候选及记牌器；再检查 320×568、390×844 和桌面比例以及旧档退出回归。
- 验证命令：`npm test -w @dreamchasers/shared`、`node_modules/.bin/tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json`、Cocos 本地预览、`npm run docs:sync`、`git diff --check`。
