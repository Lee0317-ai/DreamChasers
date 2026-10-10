# T294：胡了卜第三关奖励选择页视觉重做

- 任务编号：T294
- 负责人：Lee
- 日期：2026-08-27
- 优先级：P0
- 状态：已完成实现，待修复既有场景脚本绑定后验收
- 依赖：T291、T293
- 目标：按候选方案 2 重做第三关后的奖励选择页，形成三张错落悬浮卡片、中央选中态发光、清晰中文效果说明和底部确认按钮。
- 交互：点击卡片只切换选中态；点击确认后调用现有 `pickReward(rewardId)`，应用奖励并进入第四关。
- 允许修改文件：`GameSceneController.ts`、`HulebuV3UiCatalog.ts`、`assets/resources/ui/hulebu/t294-reward/**`、`packages/shared/src/mahjong-cocos-project.test.ts`、T294 任务/领取/模块进展/当天进展/完成文档。
- 禁止修改：奖励算法、奖励配置、关卡配置、存档协议、牌山生成、计分、Web Demo、横屏、微信小游戏 SDK、其他模块。
- 验证命令：共享 Cocos 测试、Cocos TypeScript、隔离 Web Mobile production build、390×844 第三关奖励选择与确认进入第四关实测、`npm run docs:sync`、`git diff --check`。

## 实现结果

- 奖励页采用候选方案 2：桃花宣纸背景、三张错落悬浮奖励卡、中央卡默认选中并抬高、玉绿色选中光晕、底部独立“确认选择”按钮。
- 奖励卡点击只切换 `selectedRewardId` 并重绘页面；确认按钮继续调用既有 `pickReward(rewardId)`，不改变奖励算法、关卡推进或存档协议。
- 已接入真实 Sprite：奖励页背景复用 `t293-lobby/lobby-bg`，标题复用 `t291/reward-title-panel`，确认按钮复用 `t291-jade-table/button-primary`；奖励卡继续优先使用现有奖励卡位图。

## 验证结果

- `npm test -w packages/shared -- --run src/mahjong-cocos-project.test.ts`：通过，52 个测试通过。
- `npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json`：通过。
- `git diff --check`：通过。
- 隔离 Web Mobile production build：日志包含 `build Task (web-mobile) Finished`，产物完整；Creator 返回码 36，为该工程既有归一化退出码。
- 浏览器实测暂未进入奖励页：隔离构建启动时场景已有的 `Canvas`、`BoardRoot`、`SlotRoot`、`ComboRoot`、`HudRoot` 脚本组件被 Creator 报告为 missing class，页面停留黑屏。该阻塞来自场景脚本绑定/构建环境，不是 T294 新增奖励页逻辑。
- 2026-08-27 实机反馈修复：新版奖励卡 Sprite 是空白通用卡框，旧判断因所有奖励均存在 Sprite 映射而跳过了文字层。现改为无条件创建卡内内容，将单字奖励标识、完整奖励名和效果说明分别放入主画面区、标题条和底部说明格；三层文字均作为卡片子节点跟随旋转与缩放。
- 2026-08-27 二次实机反馈修复：移除 `RewardMark` 单字占位，三类底板恢复为 `formal-v1/cards/reward-combo|score|slot`，18 个奖励分别绑定不同的现有 Sprite 主图；卡片比例调整为 `94×184`，中文名称和效果仅作为辅助说明。
- 修复确认奖励后的状态机异常：离开 `rewardChoice/eventChoice` 并进入 `encounterIntro` 后，先清空 `targetLevelOrder / rewardCandidateIds / eventOptionIds / pendingCombo`，再进入 playable phase。
- 2026-09-01 截图反馈修复：标题文字改为标题装饰图的有效内区布局（主标题下移并缩小为 22px，副标题下移并缩小为 12px）；三张奖励卡新增统一米白玉牌徽章托底，奖励图标统一缩小为 34×34，名称与说明同步调整，避免文字出框和图标突兀贴在卡面上。
