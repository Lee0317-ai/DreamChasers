# T314 完成记录：胡了卜局内牌局海风化

- 任务编号：T314
- 负责人：Lee
- 完成日期：2026-12-17

## 修改文件

- apps/game/mahjong-roguelike/source-assets/seaside-20261216/（新增 12 张局内原图：bg-board、tray-hand、drop-zone、meld-pool、hud-remaining、hud-level、hud-score、counter-panel、btn-round、btn-disabled、plaque-title、frame-tutorial）
- apps/game/mahjong-roguelike/scripts/generate-hulebu-seaside-ui-assets.cjs（bg-board 加入不透明名单）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/seaside-20261216/（生成产物，manifest 42 项）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuSeasideUiCatalog.ts（新增 board 区与局内键）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuFormalUiCatalog.ts（局内皮肤整体改指 seaside）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts（牌桌底换 bg-board、宽屏 contain 居中、sand 衬底、牌匾与 CASUAL/PLAQUE 配色海风化）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/ComboBarBinder.ts（组合钮香蕉黄/湖水蓝/灰奶油 + 深可可描边文字）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/SlotLayerBinder.ts（空槽沙滩色，启用海风木托盘并按槽数自适应宽度）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/HudBinder.ts（徽章文字按底色分配深可可/反白）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/MeldRiverLayerBinder.ts（碰牌池面板与徽章海风化，贴图改指 seaside meld-pool）
- packages/shared/src/hulebu-seaside-ui.test.ts（组件族断言扩充 + T314 接线测试）
- packages/shared/src/mahjong-cocos-project.test.ts、hulebu-lovart-ui.test.ts（陈旧断言更新）

## 实现内容

局内牌局从旧蓝绿/深绿风格整体切换到薄荷海风：桌面用俯视绿松石台面 + 木边框 AI 场景图（宽屏 contain 居中 + sand 填边）；顶部牌匾关卡=香蕉黄、分数=珊瑚红、余牌=湖水蓝；组合钮主动作香蕉黄、次动作湖水蓝、禁用灰奶油，统一深可可描边与文字；手牌槽启用海风木托盘并按槽数自适应；碰牌池、弹层、动作钮、工具钮、记牌器、教学框全部改指 seaside 组件。牌面 tiles-v3、牌山生成、关卡配置、规则、存档、音频均未动。

## 验证命令与结果

- npm exec -w packages/shared vitest -- run → 686/686 通过
- npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json → 通过
- git diff --check → 通过
- 截图验收（headless Chrome + CDP 驱动，tmp/seaside-gen-20261216/board/）：390×844 大厅/局内、320×568 局内、1280×720 局内均无黑边无溢出，文字可读，托盘/牌匾/组合钮样式符合令牌

## 遗留问题

- 碰牌池展开面板、记牌器展开面板的贴图效果未在真实交互下截图（需要局内操作触发），后续 T315 弹层专项覆盖。
- 局内弹层（combo 选择、结算、暂停、设置）仍沿用 panel-large 统一底，标题横幅 plaque-title 已生成待接线，归入 T315。
