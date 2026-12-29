# T319 完成记录：主线航线地图页海风重设计

- 任务编号：T319
- 负责人：Lee
- 完成日期：2026-12-29

## 修改文件

- apps/game/mahjong-roguelike/source-assets/seaside-20261216/（新增 bg-map、icon-lock、map-node-current、map-node-cleared、map-node-locked 共 5 张）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/seaside-20261216/（生成产物，manifest 63 项）
- apps/game/mahjong-roguelike/scripts/generate-hulebu-seaside-ui-assets.cjs（bg-map 加入不透明名单）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuSeasideUiCatalog.ts（backgrounds.map、icons.lock、mapNode 组）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts（showMainlineMapOverlay 重写、新增 drawMapDottedRoute、resolveMetaFlowBackgroundSprite 增加 map 分支）
- packages/shared/src/hulebu-seaside-ui.test.ts（icons 数组加 lock、mapNode 与 bg-map 断言、不透明名单加 bg-map）

## 实现内容

主线章节路线页从「方框 + 奶油长木条 Z 字」改为海岛航线冒险地图：专用海岛航线背景 bg-map；Graphics 绘制的 S 形虚线圆点海路（已通关段薄荷绿、前方奶油白）；圆形 Q 版关卡徽章三态（香蕉黄当前关 + 光环 + 「点击出发」气泡、翡翠绿已通关 + 三颗星、奶油灰未解锁 + 小锁）；顶部章节牌匾、章节进度胶囊（奶油底 + 薄荷进度条）、底部提示胶囊与返回大厅按钮。节点入场沿用 popIn 阶梯延迟。

## 验证命令与结果

- npm exec -w packages/shared vitest -- run → 687/687 通过
- npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json → 通过
- CDP 真实点击验收（headless Chrome + Input.dispatchMouseEvent）：登录 → 大厅 → 地图页 → 返回大厅，390x844 与 1280x720 双视口截图确认构图正确、无报错；返回大厅截图与大厅原图字节一致

## 关键决策

- 路线用 Graphics 圆点虚线而不是细长 sprite 旋转拉伸：S 形多段路径用 sprite 拼接必然接缝错位，圆点天然适应任意折线。
- 地图背景走 resolveMetaFlowBackgroundSprite 的 map 分支独立切图，不动其他页共用的 bg-lobby。

## 风险点

- drawMapDottedRoute 的圆点坐标直接依赖 points 数组，若以后关卡数变化需要同步调整点位；快速验证：进入地图页截图看虚线是否穿过每个圆章。

## 遗留问题

- 点击当前关进入牌局的开局链路未在本轮重复回归（沿用 T317 已验证的 startMainlineRun 通路）。
