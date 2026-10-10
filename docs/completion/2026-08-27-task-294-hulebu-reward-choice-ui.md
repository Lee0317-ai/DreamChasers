# T294 完成记录：胡了卜第三关奖励选择页视觉重做

- 任务编号：T294
- 负责人：Lee
- 日期：2026-08-27
- 状态：已完成实现，待修复既有场景脚本绑定后验收

## 修改文件

- `apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts`
- `apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuV3UiCatalog.ts`
- `packages/shared/src/mahjong-cocos-project.test.ts`
- T294 任务、领取、模块进展、当天进展和完成记录文档

## 实现内容

1. 按方案 2 重做奖励选择页：桃花宣纸背景、三张错落悬浮奖励卡、中央默认选中抬高、玉绿色选中光晕。
2. 增加中文选择摘要和底部独立“确认选择”按钮。
3. 卡片点击只切换选中态；确认按钮调用原有 `pickReward(rewardId)`，保持奖励效果、关卡节奏和存档结构不变。
4. 接入奖励页真实背景、标题和按钮 Sprite，奖励卡继续复用已有资源。
5. 修复通用奖励卡空白问题：三类奖励底板恢复为 formal v1 国风卡面，18 个奖励分别绑定不同的 Sprite 主图；移除单字占位，名称与效果说明只承担辅助阅读。
6. 修复确认奖励后进入下一关报错：在进入 playable phase 前清空奖励、事件和待处理组合上下文，避免 `Reward candidate ids are not allowed during playing.idle.`。

## 验证命令

- `npm test -w packages/shared -- --run src/mahjong-cocos-project.test.ts`
- `npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json`
- `git diff --check`
- 隔离 Cocos Web Mobile production build

## 验证结果

- 共享静态测试：52 个通过。
- Cocos TypeScript：通过。
- 差异检查：通过。
- 隔离构建：日志出现 `build Task (web-mobile) Finished`，产物完整；Creator 返回码 36，沿用该工程既有发布配置行为。

## 遗留问题

- 隔离构建启动时 Creator 报告场景中 `Canvas`、`BoardRoot`、`SlotRoot`、`ComboRoot`、`HudRoot` 的脚本类缺失，浏览器页面因此黑屏，尚未完成第三关奖励页的实际点击验收。该问题是既有场景脚本绑定/构建环境问题，下一任务应先修复后再补奖励页实测。
