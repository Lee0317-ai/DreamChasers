# T318 完成记录：奖励页海风卡片重设计

- 任务编号：T318
- 负责人：Lee
- 完成日期：2026-12-22

## 修改文件

- 新增 rw-shield/rw-reserve/rw-gang/rw-chi/rw-peng/rw-card 六张海风素材及 Cocos 资源（管线产物 58 项）
- HulebuSeasideUiCatalog.ts：icons 增加 shield/reserve/gangTiles/chiTiles/pengTiles，cards 增加 reward
- GameSceneController.ts：REWARD_CARD_VISUALS 全部切到海风图标；drawRewardChoices 换竖版 rw-card、徽章 62x62 深可可描边、图标 50x50、名称/详情加大加宽、选中卡上抬 12px
- 契约测试同步更新（hulebu-seaside-ui.test.ts、mahjong-cocos-project.test.ts）

## 实现内容与验证

- 奖励图标统一为海风 Q 版，不再混排 Lovart 线稿与 V3 旧图；卡面用专用竖版底图替代被拉伸变形的横版奶油卡。
- 验证：npx tsc --noEmit 通过；npm exec -w packages/shared vitest -- run → 686/686 通过。
- 预览截图：tmp/seaside-gen-20261216/board/shot-ov7-390x844-03-reward.png（文字无裁切）。
- 登录链路排查：用户「点不进去」源于打开了 10 月 10 日构建的旧 production 包（build/production/web-mobile）或预览未运行；在最新预览 localhost:7456 下用 CDP 真实鼠标事件验证 390x844 与 1280x720 均可正常登录进入大厅，控制台零报错。

## 遗留问题

- L3 难度墙（原生 0 道具）数值调优待后续任务。
