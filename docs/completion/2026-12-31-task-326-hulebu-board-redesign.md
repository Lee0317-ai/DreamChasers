# T326 完成记录：牌局页整体重设计（从 demo 感到产品感）

- 任务编号：T326
- 负责人：Lee
- 完成日期：2026-12-31

## 修改文件

- HulebuRuntimeState.ts（牌山居中修正、boardCenterY 上移、visualScale 与 boardScale 匹配、游离牌收右上角）
- HulebuPortraitLayout.ts（竖屏区域重排）
- BoardLayerBinder.ts（TILE_TOP_SCALE_BOOST=1.12、TILE_LOW_LAYER_OPACITY=100）
- SlotLayerBinder.ts（槽位放大 CELL_WIDTH 40→52、CELL_HEIGHT 54→70）
- MeldRiverLayerBinder.ts（明牌/牌河按钮圆形化 56x56、贴左上/右上角）
- ComboBarBinder.ts（组合按钮无候选时隐藏、有候选时圆形气泡浮层）
- GameSceneController.ts（新手提示加关闭按钮、looseStartX 调整）
- packages/shared/src/mahjong-cocos-project.test.ts（断言同步更新）

## 实现内容

1. 牌山居中修正：configCenterX 从硬编码 310 改为实际坐标中点，消除堆叠布局偏右问题。
2. 牌山定位优化：boardCenterY 从 0.52 提到 0.55，减少上方空白。
3. visualScale 与 boardScale 匹配：非堆叠关 visualScale 直接取 boardScale，消除牌面溢出问题。
4. stackScale 宽度安全 padding 48px，避免牌山超出屏幕边缘。
5. 游离牌收右上角：looseStartX 从 screenWidth-200 改为 screenWidth-120。
6. 槽位放大：CELL_WIDTH 40→52、CELL_HEIGHT 54→70。
7. 明牌/牌河按钮圆形化：56x56 圆形按钮贴左上/右上角。
8. 组合按钮浮层化：无候选时隐藏，有候选时 72px 圆形气泡居中浮层。
9. 新手提示加关闭按钮。
10. 顶层牌放大 1.12x，底层牌透明度 100。

## 验证命令与结果

- npx tsc --noEmit → 通过
- npm exec -w packages/shared vitest -- run → 687/687 通过
- CDP 实机截图（正常流程 startMainlineRun → startLevel(12)）：堆叠牌山居中、多层叠加层次清晰、不超出屏幕
- 选中态截图：选牌后飞入槽位，组合按钮浮层弹出正常

## 关键决策

- 非堆叠关 visualScale=boardScale 而非独立放大：牌面大小和位置间距必须匹配，否则溢出屏幕。
- configCenterX 用实际坐标中点而非硬编码 310：堆叠 shape 生成的坐标中心不一定在 310。
- boardCenterY 0.55：世界 +Y 向上，值越大越靠上，牌山视觉中心在屏幕顶部 45%。

## 风险点

- 非堆叠关（稀疏关）牌面可能比 T325 时小，但堆叠关（正常玩法）不受影响。
- 游离牌 looseStartX=screenWidth-120 在极窄屏（320px）可能跟牌山右侧重叠；已在 390px 验证正常。
- configCenterX 修正改变了所有堆叠关的牌山水平位置，如果某个 shape 本身设计偏左/偏右，居中修正后视觉会变化。
