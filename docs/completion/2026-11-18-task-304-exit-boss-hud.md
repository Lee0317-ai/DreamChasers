# T304：旧教学档退出与窄屏 Boss 目标

- 负责人：Lee。交付在本地正式 Cocos 工程，未提交、未发布。
- 修改文件：正式工程的 `GameSceneController.ts`、`runtime/HulebuRuntimeState.ts`、`contracts/HulebuSceneModel.ts`，共享包的 `hulebu-cocos-flow-integration.test.ts` 和 `mahjong-cocos-project.test.ts`，以及相关任务记录。
- 退出：解除会话前清理内存中的待选组合，不改已保存的进度。测试使用无布局种子的主线首关，准备五至八筒，展开两个吃牌候选后返回大厅；存档字节不变，恢复后可执行原第二项。
- 显示：顶部铭牌只显示已达成数与目标总数。道具栏下方第一行显示组合目标，第二行显示花色及分数；记牌器展开时暂时隐藏明细，普通局不显示目标栏。此改动不影响通关判定。
- 自动验证：修复前两个新增测试失败，其中退出用例重现原异常。修复后 `npm test -w @dreamchasers/shared`：19 个文件、666 项全部通过；`node_modules/.bin/tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json` 通过。
- 画面验证：从游客大厅继续到第 10 关，检查 1280×720 桌面与 320×568 窄屏。五项目标完整可见，未与道具、退出按钮和牌面重叠。第 20 关六项目标由回归验证，未在物理手机上手工复测。
- 遗留：本次两项修复无待办；不代表全游戏发布验收。
