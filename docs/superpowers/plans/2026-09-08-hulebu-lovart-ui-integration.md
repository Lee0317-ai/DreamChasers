# 胡了卜 Lovart UI 全量接入实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans (recommended). Steps use checkbox syntax for tracking.

**Goal:** 将 Lovart 整套 UI 应用到胡了卜 Cocos 游戏，并跑通登录、局外、牌局、奖励与结算流程。

**Architecture:** 保留现有领域规则与场景控制器，把 Lovart 图片作为 Cocos SpriteFrame 资源，通过现有 Catalog/Binder 接入。文字、数值和状态继续由运行时动态渲染；页面切换和按钮行为复用现有 GameSceneController 与领域状态机。

**Tech Stack:** Cocos Creator 3.8.8、TypeScript、SpriteFrame、Vitest、Node.js 构建脚本。

**Spec:** 用户确认的 Lovart UI 全量接入方案，来源于本会话已确认设计。

## Global Constraints

- 维持手机竖屏基准 390×844，同时适配桌面端。
- 局内保持俯视多层堆叠牌山，不能改成侧视牌塔或平铺网格。
- 不覆盖工作区中已有的其他改动。
- 新增或修改文本文件使用 UTF-8 无 BOM。
- 中文文字优先使用 Cocos 动态文本渲染。

### Task 1: 盘点 Lovart 资源与现有绑定

**Files:**
- Modify: apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuMetaFlowUiCatalog.ts
- Modify: apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuV3UiCatalog.ts
- Test: packages/shared/src/mahjong-cocos-project.test.ts

- [ ] 列出登录、大厅、模式、地图、牌局、奖励、失败和结算资源，并与 catalog key 一一对应。
- [ ] 为缺失资源建立 fallback，保证旧场景仍可启动。
- [ ] 增加资源 key、SpriteFrame 路径和必需状态的回归断言。
- [ ] 运行 npm exec -w packages/shared vitest -- run mahjong-cocos-project。

### Task 2: 接入局外页面

**Files:**
- Modify: apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts
- Modify: apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/application/HulebuAuthAdapter.ts
- Modify: apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/bootstrap/HulebuSampleSceneModel.ts

- [ ] 接入登录页和大厅页背景、标题、主按钮、底部导航与左上角退出登录。
- [ ] 接入模式、地图、成长/收藏和设置入口，复用已有状态转换。
- [ ] 将登录失败转换为统一提示状态，不直接抛出未处理异常。
- [ ] 验证登录到大厅、退出回登录、进入模式和地图的点击闭环。

### Task 3: 接入局内 UI

**Files:**
- Modify: apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/BoardLayerBinder.ts
- Modify: apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/ComboBarBinder.ts
- Modify: apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts

- [ ] 接入牌桌背景、顶部关卡/分数/余牌 HUD、八格主槽和吃碰杠胡操作区。
- [ ] 保持俯视多层牌山层级、阴影、点击区域和锁牌暗态。
- [ ] 接入洗牌、撤回、透视、弃牌等工具按钮并保持现有行为。
- [ ] 验证 390×844 下牌山、槽位和按钮不重叠，桌面端不出现黑边或左上角缩放。

### Task 4: 接入奖励、暂停、失败与结算

**Files:**
- Modify: apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts
- Modify: apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuV3UiCatalog.ts
- Test: packages/shared/src/mahjong-cocos-project.test.ts

- [ ] 使用三张独立奖励图案卡片，保留选中抬高、确认和进入下一关逻辑。
- [ ] 接入暂停、失败、重试、返回大厅和结算奖励弹框。
- [ ] 确保弹框打开时暂停牌局输入，关闭后恢复输入。
- [ ] 验证奖励点击不会报错，且确认后状态正确清理。

### Task 5: 构建与视觉回归

**Files:**
- Modify: docs/modules/mahjong-roguelike/PROGRESS.md
- Create: docs/completion/2026-09-08-task-lovart-ui-integration.md

- [ ] 运行 Cocos TypeScript 检查与共享测试。
- [ ] 运行 npm run game:hulebu:build 和 npm run game:hulebu:verify-build。
- [ ] 检查登录、大厅、模式、地图、牌局、奖励、暂停、失败和结算的移动端/桌面端截图。
- [ ] 运行 npm run docs:sync 与 git diff --check。
- [ ] 记录已完成项、验证结果和遗留问题。
