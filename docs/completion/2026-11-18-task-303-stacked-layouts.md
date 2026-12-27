# T303：十种错位牌山接入正式对局

- 负责人：Lee。交付为 Cocos 3.8.8 正式工程的本地改动，未构建发布包。
- 文件：正式工程的 `config/HulebuStackLayouts.ts` 及其导入元数据、`config/HulebuLevelConfig.ts`、`config/HulebuMountainGenerator.ts`、`GameSceneController.ts`、`runtime/HulebuRuntimeState.ts`、`contracts/HulebuSceneModel.ts`、`BoardLayerBinder.ts`；专项测试 `packages/shared/src/hulebu-stacked-layouts.test.ts`，以及 T303 任务、领取、模块进度、交接和当天记录。
- 轮廓：叠桥、回廊、云阶、菱台、双阙、折扇、曲水、十字枢、分汀、雁阵。每十关乱序用全十款，跨轮不连出。新局保存布局种子，旧档原样恢复，主线首关仍是原教学。
- 实现：保留原牌和合法组合的取牌顺序，根据新坐标重建遮挡；显示和交互使用同一套牌山位置。新桌道具栏移至记牌器右侧，旧桌不变。
- 验证：`npm test -w @dreamchasers/shared`：19 个文件、664 项通过（牌山专项 5 项）。以固定种子回放主线第 2 至 20 关，逐组取牌并执行吃碰杠胡，两场 Boss 均满足正式通关条件；另验证新旧快照恢复、十款不同轮廓及其他模式轮换。
- 类型检查：仓库 `node_modules/.bin/tsc --noEmit -p` 分别传入正式 Cocos 根目录的 `tsconfig.json` 与 `tsconfig.domain.json`。两项通过。额外的 `npm run typecheck -w @dreamchasers/shared` 未过：其他工作中的三个测试文件报告 7 个错误，未改动这些文件。
- 画面验证：独立本地来源在 Creator 浏览器预览打开每日局「双阙」。467×745 时点击右下八万，手牌出现八万；点击顶部撤回，八万复位且次数减少。1280×720 桌面保留居中竖屏牌桌。并非十款均在物理手机上手工通关。
- 遗留：旧教学进度在吃牌候选展开时直接点退出，出现 `Pending combo context is not allowed during failed.`；窄屏的 Boss 目标文字溢出。这两项仅记录，未修复，不能把本次验证当作全游戏发布验收。
