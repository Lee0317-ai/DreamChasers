# T327 完成记录：牌局页备用槽/牌河容器语义与牌山放大收尾

- 任务编号：T327
- 负责人：Lee
- 完成日期：2026-12-31

## 修改文件

- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/SlotLayerBinder.ts（新增备用槽托盘 ReserveTray + ReserveLabel“暂存”标签）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/MeldRiverLayerBinder.ts（牌河空格改为淡细框，有牌时才画实底）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuRuntimeState.ts（stackScale 高度预算 0.58→0.66，宽度 padding 48→24）
- docs/tasks/items/T327-hulebu-reserve-river-polish.md
- docs/tasks/claims/T327-lee.md

## 实现内容

1. 备用槽容器化：新增 ReserveTray 节点（沙色半透明圆角底板，高度 = 格子 + 18px 标签带），顶部带子里放“暂存”标签。托盘中心比格子中心高 9px，底部与格子齐平。
2. 牌河空格弱化：空格只画淡棕色细框（RIVER_EMPTY_STROKE #785c46 alpha 90），有牌时才画实底 + 黑描边。
3. 牌山放大：stackScale 高度预算 0.58→0.66，让矮宽型堆叠形状（十字枢、菱台）也能撑开；宽度 padding 48→24 释放左右余量。

## 验证命令与结果

- npx tsc --noEmit → 通过
- npm exec -w packages/shared vitest -- run → 687/687 通过
- CDP 实机截图（正常流程 startMainlineRun → startLevel(12)）：
  - 云阶/双阙/十字枢三种堆叠形状均铺满台面，顶到边框，不超出屏幕
  - “暂存”标签正确显示在备用槽托盘顶部带子里
  - 牌河空格弱化成淡框，不再和有牌格视觉权重相同
  - 选中牌后飞入槽位，余牌数正确递减

## 关键决策

- 备用槽用托盘 + 标签而不是图标：托盘和主槽条视觉语言一致（都是圆角底板），标签“暂存”直接说明用途，不引入新图标资源。- 牌河空格用淡框而不是隐藏：保留位置感让玩家知道牌河有几个格子，但视觉权重低于有牌格。
- stackScale 高度预算 0.66 而不是更高：0.66 已让矮宽形状撑满台面，再高会让高瘦形状（回廊、折扇）超出。

## 风险点

- 备用槽托盘的 ReserveTray 节点是运行时动态创建的，如果 SlotRoot 子节点顺序被其他代码改动，setSiblingIndex 可能失效；当前 sibling 设为 SlotTrayArt 之后，验证正常。
- 牌山放大后矮宽形状左右贴边，极窄屏（320px）可能超出；宽度 padding 24 在 390px 验证正常。
