# T325：牌局页 P0 优化（牌山布局重排、重叠深度收敛、被压态强化）

- 任务编号：T325
- 负责人：Lee
- 日期：2026-12-31
- 优先级：P0
- 状态：完成

## 背景与证据

专业测评视角下，当前牌局页存在三个核心问题：
1. 纵向空间错配：牌山被压在中间窄带，上下大块空白，视觉焦点不集中。
2. 密集布局下牌面不可读：环形牌山重叠深度过高，筒子/条子小点数无法辨认。
3. 可点/被压区分度不够：被压牌只是偏暗偏绿，与可点白牌在密集区混在一起。

## 改动范围

- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/config/HulebuMountainGenerator.ts
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/BoardLayerBinder.ts
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuPortraitLayout.ts
- packages/shared/src/mahjong-config.ts（若 spacing/overlap 参数在配置层）

## 验证命令

- npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json
- npm exec -w packages/shared vitest -- run
- CDP 截图验收 2-2 密集关与 1-4 稀疏关
