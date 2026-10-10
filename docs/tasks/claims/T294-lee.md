# T294：胡了卜第三关奖励选择页视觉重做

- 任务：胡了卜第三关奖励选择页视觉重做
- 领取人：Lee
- 领取时间：2026-08-27
- 状态：已完成实现，待验收
- 允许修改文件：`GameSceneController.ts`、`HulebuV3UiCatalog.ts`、`assets/resources/ui/hulebu/t294-reward/**`、`packages/shared/src/mahjong-cocos-project.test.ts`、T294 相关文档。
- 禁止修改文件：奖励算法、奖励配置、关卡配置、存档协议、牌山生成、计分、Web Demo、横屏、微信小游戏 SDK、其他模块。
- 验证命令：共享 Cocos 测试、Cocos TypeScript、隔离 Web Mobile production build、390×844 奖励选择实测、`npm run docs:sync`、`git diff --check`。
- 结果：奖励选择页方案 2 已实现并通过静态测试、TypeScript 检查和隔离构建；浏览器实测被场景既有 missing class 黑屏阻塞。
