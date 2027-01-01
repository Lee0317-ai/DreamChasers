# T328：牌局页尺寸回调（牌山/槽位/工具按钮）

- 任务编号：T328
- 负责人：Lee
- 日期：2026-12-31
- 优先级：P0
- 状态：已完成

## 背景

T327 实机反馈「整个页面太大了都看不清」。核实三处越界：

1. 牌山：T327 把 stackScale 高度预算 0.58→0.66、宽度 padding 48→24，牌面过大叠压严重。
2. 槽位：T326 把 CELL_WIDTH 40→52，8 槽 ×52 + 7×4 间隙 + 30 托盘边 = 474px > 390px 屏宽，两侧各溢出约 40px。
3. 工具按钮：3 个 84px 按钮偏移 -46/+46/+138，右边缘 375 贴边，四个按钮塞满整行。

## 改动范围

- HulebuRuntimeState.ts（stackScale 高度预算 0.66→0.52、宽度 padding 24→64）
- SlotLayerBinder.ts（CELL_WIDTH 按屏宽自适应，8 槽必须塞进屏宽减 24px）
- GameSceneController.ts（工具按钮 84→76，偏移收紧）
- packages/shared/src/mahjong-cocos-project.test.ts（断言同步）

## 验证命令

- npx tsc --noEmit
- npm exec -w packages/shared vitest -- run
- CDP 截图验收：390×844 正常流程 startMainlineRun → startLevel(12)，确认槽位条不溢出、牌面可读、按钮有呼吸感
