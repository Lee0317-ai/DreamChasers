# T293 完成记录：胡了卜启动首页与胡按钮回归修复

- 任务编号：T293
- 负责人：Lee
- 日期：2026-08-20
- 状态：待验收

## 修改文件

- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/ComboBarBinder.ts
- packages/shared/src/mahjong-cocos-project.test.ts
- T293 任务、领取、CHANGE_INTAKE、模块进展与交接文档

## 实现内容

1. 移除启动阶段对 active run 的自动恢复。现在打开正式场景始终先进入登入/首页，完成认证进入大厅后，用户可显式点击“继续本轮”恢复存档。
2. 移除组合按钮的重复 TOUCH_END 监听，只保留 Cocos Button.CLICK，避免一次触摸派发两次组合命令，导致“胡”按钮或多候选组合层看起来无响应。
3. 增加启动流程和组合按钮单事件绑定回归测试。

## 验证命令与结果

- npm run test -w packages/shared -- mahjong-cocos-project：通过，48/48。
- npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json：通过。
- git diff --check：通过。
- npm run test -w packages/shared：未全绿，7 个与本任务无关的既有原型/import graph 断言失败，未修改其相关代码。
- npm run game:hulebu:verify-build：因工作区原有 settings/v2/packages/information.json 未提交修改触发脏快照门禁；该文件未被本任务修改。

## 遗留问题

- 待工作区 settings/v2/packages/information.json 恢复干净后，重跑 Cocos production build/verify，并在桌面与 390×844 视口完成首页、大厅继续入口和“胡”按钮的真实包交互验收。

