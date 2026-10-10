# T298：胡了卜 Lovart UI 整体迁移

- 任务：胡了卜 Lovart UI 整体迁移
- 领取人：Lee
- 领取时间：2026-09-11
- 状态：待验收
- 2026-09-16 续领：Lee 根据玩家实测修复局外素材错绑、黑底按钮、文字压框及浏览器显示比例；允许追加修改 bootstrap/HulebuSampleSceneModel.ts、局外相关专项测试。保留 T299 音频/动画及工作区其他修改；不改规则、存档、SDK，不删除任何资源。验证采用专项测试、Cocos tsc、390x844 和桌面实际点击及截图。
- 2026-09-15 续领：Lee 按用户反馈修复局外 UI 回归，继续占用 Catalog、Controller 的资源选择和专项测试范围；保留 T299 音频/动画。先恢复登录、大厅和局外菜单适配的原素材，不删除 Lovart 资源，不整体回滚文件；视觉验收前不宣称整套 UI 完成。
- 本轮验证：6 个专项测试文件 84/84、Cocos TypeScript 通过；7456 拒绝连接，Creator/Dashboard 启动尝试未恢复预览，桌面/移动截图验收未完成。
- 允许修改文件：apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/lovart-20260911/**、apps/game/mahjong-roguelike/scripts/generate-hulebu-lovart-ui-assets.cjs、assets/scripts/assets/HulebuLovartUiCatalog.ts、assets/scripts/assets/HulebuV3UiCatalog.ts、assets/scripts/assets/HulebuFormalUiCatalog.ts、assets/scripts/GameSceneController.ts（仅页面背景与 Lovart UI 资源接线）、packages/shared/src/hulebu-lovart-ui.test.ts、T298 任务/领取/进展/完成文档和 docs:sync 自动摘要。
- 禁止修改文件：T297 音频目录和音频测试；玩法规则、计分、关卡、存档、Web Demo、横屏逻辑、小游戏 SDK 及其他任务资源。
- 验证命令：npm exec -w packages/shared vitest -- run hulebu-lovart-ui；npm exec -w packages/shared vitest -- run mahjong-cocos-project；npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json；npm run docs:sync；git diff --check；Cocos production build 与 390x844 逐页检查。
- 当前边界：T297 只修改独立音频目录；T298 修改 Controller 时只触及页面背景选择和资源路径，不改音频或玩法逻辑。
- 已完成：Lovart Catalog、逐页面背景选择、奖励图标和事件页卡片式组件接线。
- 验证结果：`hulebu-lovart-ui` 6/6、`hulebu-cocos-combo-feedback` 4/4、Cocos TypeScript 检查和生成器重建均通过；`mahjong-cocos-project` 仍有 1 个既有 T291 布局正文断言失败。
- 遗留问题：`npm run game:hulebu:verify-build` 仍被 dirty-input 门禁拦截，正式包和浏览器逐页验收待干净提交快照后执行。Cocos `node:fs` 与 Vitest runtime 报错对应的资源树污染已移除；T291 布局断言已修正并通过。
- 下一步：保留前置任务改动，待干净提交快照后执行正式包与视口验收。
- 2026-10-10 下午续：自动通关驱动打穿第 1-3 关到达奖励页；修复通关横幅文字对比度、Lovart 按钮资源路径 404、奖励页副标题遮挡三处缺陷；补 Lovart 资源存在性契约测试。事件页/整局结算页端对端、奖励卡文字压带、实体手机听感留待人工验收。
- 2026-10-10 续领：Lee 完成正式包构建与逐页截图验收。定位构建失败根因为本机 `ELECTRON_RUN_AS_NODE=1` 泄漏进 Creator 子进程（构建需 `env -u ELECTRON_RUN_AS_NODE` 前缀）。修复局外背景错误落到 loading 烘焙白条图、secondaryButton 错指 entry-bar 白圈、微信登录白字不可读、FIXED_WIDTH 宽屏裁切四处问题。文件范围追加 settings/v2/packages/project.json 与 packages/shared/src/mahjong-cocos-project.test.ts。正式包 build 56ae9387ead7-20261010T041717Z 通过；390x844 与 1280x760 逐页截图验收通过；专项测试 67/67、Cocos tsc 通过。事件/奖励/结算页待实机玩到对应节点后补验。
