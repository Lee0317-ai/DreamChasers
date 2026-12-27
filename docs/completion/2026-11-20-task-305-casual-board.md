# T305：休闲风牌局接入完成记录

- 任务编号：T305。负责人：Lee。日期：2026-11-20。
- 修改文件：正式 Cocos 的 GameSceneController、HulebuPortraitLayout、ComboBarBinder、SlotLayerBinder、MeldRiverLayerBinder；shared 的 hulebu-casual-board.test.ts 和 mahjong-cocos-project.test.ts；任务与模块记录。
- 实现内容：蓝绿桌面、底部道具、独立牌河与备用槽、明牌入口、组合牌面预览和取消入口、记牌器输入保护。保持现有规则、牌山、存档、局外页面和胡杠反馈。
- 验证：`npm test -w @dreamchasers/shared -- --testTimeout=20000 --maxWorkers=2 --reporter=dot`，20 文件 669 项通过；`node_modules/.bin/tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json`，通过。
- 浏览器：独立存档来源，桌面真点取牌、弃牌入河、撤回；390×844 冷启动续到两组吃牌候选，取消后保持 4 张，重新选择第二组后余 1 张、得 10 分。记牌器打开时点洗牌不扣次数，取牌处理器也拒绝输入。320×568 和 390×844 终局六项目标均完整显示。截图存于本机 `tmp/t305-*.jpg`。
- 遗留：预览热切视口时曾出现拉伸和输入偏移，固定尺寸刷新后实点正常。本轮未验收原生端或发布包，未提交、未推送。
