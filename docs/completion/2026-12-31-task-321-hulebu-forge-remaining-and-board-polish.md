# T321 完成记录：剩余页面素材新管线重做 + 牌局页重点打磨

- 任务编号：T321
- 负责人：Lee
- 完成日期：2026-12-31

## 修改文件

- apps/game/mahjong-roguelike/source-assets/seaside-20261216/（45 张剩余素材全部换新；badge.png 二次重做为横版铜钱胶囊）
- apps/game/mahjong-roguelike/source-assets/seaside-forge-20261231/（raw 生成图 + processed 后处理产物）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/seaside-20261216/（管线产物，63 项 manifest 重建）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts（牌局工具钮布局、牌匾贴图、牌河条带、铜钱徽章文字位、玩法/图鉴/成长页标题横幅与卡片间距）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/MeldRiverLayerBinder.ts（空碰杠池文案居中）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuPortraitLayout.ts（toolY 上抬）
- docs/tasks/items/T321-hulebu-forge-remaining-and-board-polish.md

## 实现内容

1. 剩余 45 张素材（登录/大厅背景、6 按钮、卡牌、奖励卡、底导航、入口条、大面板、徽章、10 通用图标、4 张导航卡、6 张入口卡、3 吉祥物、泳圈、5 奖励图标）全部走 pptoken 生成 + forge process QC 管线重做；10 张透明通道生成失败的按既定降级路径（洋红底 + chroma_key + despill）通过。
2. 牌局页打磨：顶牌匾（关卡/分数/余牌）贴海风徽章美术（ShellArt 底层 + 文字叠加，加载失败保留 Graphics 色块兜底）；工具钮接软糖图标并修复图标压字（文字右移、徽标挪右上角半出框）；按钮 44→40、toolY 25→29 缓解宽屏贴底；牌河条带由整宽白板改半透明深湖绿内嵌带；空碰杠池文案居中。
3. 局外页统一：badge.png 从方形铜钱重生成横版胶囊（左金币 + 右奶油文字区），裁中段平直区拼接到 2.57:1 匹配槽位，7 处铜钱文字右移进奶油区；玩法/图鉴/成长页标题统一骑香蕉黄横幅 + 奶白描边；模式角标换饱和主题色（黄/蓝/珊瑚/叶绿）；修复成长/图鉴卡详情行被卡片底部海藻装饰裁切。

## 验证命令与结果

- npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json → 通过
- npm exec -w packages/shared vitest -- run → 687/687 通过（期间 1 次 5s 超时为 Creator 重编译 + 多 Chrome 实例并发下的负载抖动，隔离复跑 28/28 通过）
- node apps/game/mahjong-roguelike/scripts/generate-hulebu-seaside-ui-assets.cjs → 63 项 manifest 全量重建
- CDP 真实点击 + __HULEBU_DEBUG__.previewOverlay 截图验收 12 个页面状态：登录/大厅/地图/牌局/记牌器展开/明牌池展开/结算/奖励/失败/玩法/图鉴/成长
- 玩法冒烟：debug selectTile 选 3 张 4 条 → 点碰 → 余牌 15→12、分数 0→28、明牌 0→1，无控制台异常

## 关键决策

- 工具钮徽标挪到按钮右上角半出框（休闲游戏通用角标位）而不是内部挤压：84px 宽按钮内图标 + 文字 + 徽标三者横向必然重叠。
- 铜钱徽章重生成横版胶囊而不是改 UI 槽位：6 个页面共用 108x42 槽位，改图比改 6 处布局安全；图比例不符时裁中段平直区拼接，奶油平面区接缝无痕。
- 记牌器展开面板保留白底不贴美术：密集牌格矩阵需要安静背景保证可读性。

## 风险点

- LabelOutline.color/width 是 deprecated API（控制台有 warning），Creator 升级后可能移除，需迁移 outlineColor/outlineWidth。
- 奖励页三选一卡片只在真实第 3 关通关后渲染（rewardCandidateIds 关卡中途为空属预期）；本轮卡片美术通过素材直查确认，未做整页实机截图。

## 遗留问题

- 桌面横屏下牌局页仍是居中竖栏 + 两侧沙色 letterbox（bg-board 为竖版画无法平铺横屏）；如需横屏全铺需另出横版台面画。
