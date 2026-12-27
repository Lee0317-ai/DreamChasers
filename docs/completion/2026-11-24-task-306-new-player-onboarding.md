# T306：新手开局与教学提示收口完成记录

- 任务编号：T306。负责人：Lee。日期：2026-11-24。
- 修改文件：`GameSceneController.ts`；`packages/shared/src/mahjong-cocos-project.test.ts`、`hulebu-cocos-flow-integration.test.ts`；任务与领取分片。
- 实现内容：
  - 局内教学只保留左侧教学板一个声音，删除重复播报同一句文案的吉祥物气泡（`updateMascotGuide` 移除，过关/失败覆盖层提示保留）。
  - 全新主线（`bestMainlineLevel === 0`）跳过流派选择，默认碰开流直接进第 1 关；已有进度玩家与各模式入口不变。
  - 牌局顶部牌匾、分数/关卡/余牌内层面、退出按钮与教学板统一为休闲配色；移除不再使用的正式牌匾贴图接线（`TOP_PLAQUE_SPRITES`、`applyTopPlaqueSprite`）。
- 验证命令与结果：
  - `npm exec -w packages/shared vitest -- run mahjong-cocos-project hulebu-cocos-flow-integration hulebu-casual-board`：3 文件 130 项通过。
  - `npm test -w @dreamchasers/shared -- --testTimeout=20000 --maxWorkers=2 --reporter=dot`：20 文件 672 项通过（新增 2 项流程回归与 1 项项目断言）。
  - `node_modules/.bin/tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json`：通过。
  - 浏览器独立新档 390×844 实点：游客→开始旅程→地图节点 1 直接进第 1 关（phase 记录 title→lobby→playing，无 archetype），教学仅一处、无吉祥物气泡；1492×665 桌面比例复查一致。截图 `tmp/hulebu-release-audit-20261109/nov24-t306-board.png`、`nov24-t306-desktop-board.png`。
  - `npm run docs:sync`：已同步。`git diff --check`：通过。
- 遗留问题：未构建发布包、未验原生端与真实微信登录；连续主线与候选包验收仍属 T301；`updateShellPlaqueText` 为改动前已存在的未引用方法，按规则保留未删。
