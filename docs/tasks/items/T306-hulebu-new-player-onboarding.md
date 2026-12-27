# T306：新手开局与教学提示收口

- 任务编号：T306
- 负责人：Lee
- 日期：2026-11-24
- 状态：已完成
- 优先级：P1
- 依赖：沿用 T305 休闲牌局与 T301 进行中的规则回归；来源为 2026-11-20 上线差距审查 P1 项。
- 目标：消除局内教学文案重复；全新玩家首局少一次必选决策；牌局顶部牌匾与教学板视觉与休闲牌桌一致。
- 允许修改：
- `GameSceneController.ts` 的教学提示去重、新开主线直通与牌匾/教学板配色（路径 `apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/`）
- `packages/shared/src/mahjong-cocos-project.test.ts`、`packages/shared/src/hulebu-cocos-flow-integration.test.ts` 对应断言与新增回归
- T306 分片、`docs/tasks/CHANGE_INTAKE.md`、`docs/tasks/NEXT_ID.md`、领取分片、模块进展/交接、当天进展、完成记录
- 禁止修改：牌山生成、关卡与奖励配置、规则与存档格式、局外页面结构、音画反馈、T301 未释放的结算逻辑、发布包；不提交、不推送。
- 步骤与验收：
  1. 教学面板显示时吉祥物不再重复同一句提示；过关/失败提示保留。
  2. `bestMainlineLevel === 0` 的全新主线自动带默认流派进第 1 关；老玩家与各模式入口不变；补 harness 回归。
  3. 顶部牌匾与教学板改用休闲配色，移除不再使用的正式牌匾贴图接线。
  4. 390×844 新档实点：游客→开始旅程→直接进第 1 关，教学只出现一处；桌面比例复查。
- 验证命令：shared 测试、Cocos tsc、本地预览实点、docs:sync、git diff --check。
