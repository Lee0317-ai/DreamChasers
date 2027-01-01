# T327：牌局页备用槽/牌河容器语义与牌山放大收尾

- 任务编号：T327
- 负责人：Lee
- 日期：2026-12-31
- 优先级：P1
- 状态：已完成

## 背景

T326 后牌局页堆叠牌山已居中饱满，但实机截图暴露三个问题：

1. 备用槽（Reserve）空着时是孤立的米色方块悬在主槽条上方，没有托盘和标签，玩家不知道它是什么。
2. 牌河圆钮「0/2」旁的两个空格没有任何语义标识。
3. 矮宽型堆叠形状（十字枢、菱台）受高度预算 0.58 限制，牌山只占屏宽 63%，上下台面空白明显。

## 改动范围

- SlotLayerBinder.ts（备用槽托盘底板 + 标签）
- MeldRiverLayerBinder.ts（牌河空格弱化 + 圆钮图标语义）
- HulebuRuntimeState.ts（stackScale 高度预算 0.58→0.66、宽度 padding 48→24）
- packages/shared/src/mahjong-cocos-project.test.ts（断言同步）

## 验证命令

- npx tsc --noEmit
- npm exec -w packages/shared vitest -- run
- CDP 截图验收：正常流程 startMainlineRun → startLevel(12)，确认备用槽有托盘、牌河空格弱化、牌山放大后不超屏
