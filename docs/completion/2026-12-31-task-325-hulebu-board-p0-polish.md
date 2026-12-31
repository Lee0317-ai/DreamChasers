# T325 完成记录：牌局页 P0 优化（牌山布局重排、重叠深度收敛、被压态强化）

- 任务编号：T325
- 负责人：Lee
- 完成日期：2026-12-31

## 修改文件

- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/BoardLayerBinder.ts（被压牌透明度 210→135，被压 tint 恢复白色）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/config/HulebuMountainGenerator.ts（环形半径 142x92→118x78，层间 stackOffset 4→3）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuRuntimeState.ts（boardCenterY 0.56→0.46，牌山拟合放大预算 0.38→0.46，stackScale 上限 1.45→1.6，boardVisualScale 上限 1.45→1.7）
- docs/tasks/items/T325-hulebu-board-p0-polish.md

## 实现内容

1. 被压态强化：被压牌透明度从 210 降到 135，sprite tint 恢复纯白（不再染色），靠透明度区分层级，可点白牌与被压暗牌对比明显。
2. 重叠深度收敛：环形模板 radiusX 142→118、radiusY 92→78；层间 stackOffset 4→3，堆叠更紧凑。
3. 牌山上移放大：boardCenterY 从 screenHeight*0.56 提到 0.46（Y 向下坐标系，数值小=靠上）；牌山可用高度预算 0.38→0.46，stackScale 上限 1.45→1.6，boardVisualScale 上限 1.45→1.7，密集关单牌明显放大。

## 验证命令与结果

- npx tsc --noEmit → 通过
- npm exec -w packages/shared vitest -- run → 687/687 通过
- CDP 实机截图 2-2 关（102 张环形牌山）：牌山上移、被压牌半透明可见、可点牌亮白区分清晰
- 交互冒烟：debug selectTile 点「六万」→ 牌飞入槽位、余牌 102→101，无异常
- 调试教训：cc.UIOpacity 在运行时全局对象上是 undefined，getComponent(cc.UIOpacity) 拿不到，需用 _components.find(c=>c.constructor.name==='UIOpacity') 检查

## 关键决策

- 被压态用透明度而不是染色：sprite tint 乘色会把牌面贴图染成灰绿色，观感像「脏了」；透明度让底层牌自然变暗但保留牌面颜色，更接近 Vita 式压牌的视觉语言。
- 牌山上移用 boardCenterY 0.46 而不是动 PortraitLayout 的 tableTop：tableTop 影响台面背景绘制，动它会牵连 BoardZones 条带；boardCenterY 只影响牌山位置，改动最小。

## 风险点

- 环形/螺旋模板半径缩小后，极端宽屏下牌山可能显得更窄；已在 430x932 竖屏验证正常，横屏未单独验收（横屏牌山布局本身是已知遗留项）。
- boardVisualScale 上限提到 1.7 后，稀疏关（<48 牌）单牌会更大，若后续有超大牌反馈可回调到 1.5。
