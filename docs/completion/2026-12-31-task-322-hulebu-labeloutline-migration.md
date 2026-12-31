# T322 完成记录：LabelOutline 弃用 API 迁移

- 任务编号：T322
- 负责人：Lee
- 完成日期：2026-12-31

## 修改文件

- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts
- docs/tasks/items/T322-hulebu-labeloutline-migration.md

## 实现内容

GameSceneController 中 5 处 LabelOutline 组件用法（约 2000/2024/2156/2649 行及 applyCreamOutline 辅助函数）迁移到 Label 内置的 enableOutline/outlineColor/outlineWidth 属性，移除 LabelOutline import。LabelOutline 组件自 Cocos Creator 3.8.2 起整体 deprecated，控制台持续刷 warning。

## 验证命令与结果

- npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json → 通过
- CDP 真实运行两轮（登录→大厅→地图→牌局）：控制台 warnings(0)，迁移前同类路径有 LabelOutline deprecation warning

## 关键决策

- 迁到 Label 内置描边属性而不是保留组件加 @ts-ignore：3.8.2 起官方推荐路径，且少挂一个组件运行时开销更小。

## 风险点

- 低。描边视觉参数（颜色/宽度）1:1 平移，若某处文字描边观感变化，先查对应 label 的 outlineWidth 数值。
