# T328 完成记录：牌局页尺寸回调（牌山/槽位/工具按钮）

- 任务编号：T328
- 负责人：Lee
- 完成日期：2026-12-31

## 修改文件

- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuRuntimeState.ts（stackScale 高度预算 0.66→0.52，宽度 padding 24→64）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/SlotLayerBinder.ts（CELL_WIDTH/CELL_HEIGHT 改为按屏宽自适应）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts（工具按钮 84→76，偏移 -46/+46/+138 → -42/+42/+126）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuPortraitLayout.ts（toolY 24→32，slotY 78→88）
- docs/tasks/items/T328-hulebu-board-size-rollback.md
- docs/tasks/claims/T328-lee.md

## 实现内容

1. 牌山回调：撤销 T327 的放大，stackScale 高度预算 0.66→0.52，宽度 padding 24→64，牌面回到可读尺寸。
2. 槽位自适应：CELL_WIDTH/CELL_HEIGHT 从常量改为 resolveCellWidth(screenWidth, slotCount)，N 槽 + 间隙 + 托盘边必须塞进屏宽减 24px，上限 52 保留放大效果，窄屏自动收缩。
3. 工具按钮收窄：宽 84→76，三个按钮偏移收紧，底栏 toolY 24→32、slotY 78→88 留出 home indicator 安全区。

## 验证命令与结果

- npx tsc --noEmit → 通过
- npm exec -w packages/shared vitest -- run → 687/687 通过
- CDP 实机截图 390×844（正常流程 startMainlineRun → startLevel(12)）：
  - 回廊/十字枢两种堆叠形状牌面清晰可读，叠压层次分明
  - 8 槽完整落在屏内，木托盘两端有边距，不再溢出
  - 四个工具按钮完整可见，底部有安全区
  - 备用槽“暂存”托盘正常

## 关键决策

- 槽位宽度用自适应函数而不是调小常量：slotLimit 可通过奖励扩到 10+，固定常量在多槽时仍会溢出，自适应一劳永逸。
- 牌山高度预算停在 0.52：比 T326 的 0.58 略小，实机看牌面已清晰且台面有呼吸感，再小会回到“空旷”问题。
- 工具按钮收窄而不是改布局：四个按钮一行是既定信息架构，只调尺寸不动结构。

## 风险点

- resolveCellWidth 在 320px 极窄屏 + 10 槽时会收缩到 32px 下限，牌面可能偏小；390px 8 槽实测约 38px 正常。
- 底栏上移 8px 后 tableBottom 跟着上移，牌山可用高度略减；十字枢/回廊实测无遮挡。
