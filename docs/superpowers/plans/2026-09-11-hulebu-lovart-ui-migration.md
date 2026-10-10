# 胡了卜 Lovart UI 整体迁移实施计划

> 本计划在当前工作区内执行，按步骤逐项验证。

**目标：** 将 Lovart 导出的胡了卜新视觉归档为独立 Cocos 资源版本，并通过 Catalog 让现有页面可稳定引用。

**架构：** 保留现有运行时页面和玩法状态机，新增 `lovart-20260911` 资源根目录。整屏稿作为背景，组件总图按确定性坐标裁切为独立 PNG；资源路径集中在 `HulebuLovartUiCatalog.ts`，现有 Catalog 通过兼容映射引用新资源。

**技术栈：** Cocos Creator 3.8.8 SpriteFrame、PNG/WebP、TypeScript、Vitest、Node.js 图像裁切脚本。

**规格：** `docs/superpowers/specs/2026-09-11-hulebu-lovart-ui-migration-design.md`

## 全局约束

- 不覆盖既有 `t291`、`t293`、`component-pack-v3` 资源。
- 不修改 T297 当前锁定的 `GameSceneController.ts`、音频目录和音频测试。
- 中文文字继续由 Cocos `Label` 动态渲染。
- 基准画布为 `390x844`，宽窗口使用现有背景填充策略。
- 不修改玩法规则、牌山、关卡、计分、存档、Web Demo、横屏逻辑和小游戏 SDK。

### 任务 1：归档 Lovart 原始资源和来源清单

**文件：**
- 新增：`apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/lovart-20260911/source/**`
- 新增：`apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/lovart-20260911/manifest.json`

- [ ] 从 `/Users/lee/Downloads/export (1).zip` 复制原始图，不改名内容，只在 manifest 中记录中文原名、类型、尺寸和用途。
- [ ] 用 `sips` 检查所有图像尺寸，确认整屏稿与总图分类。
- [ ] 用 `git diff --check` 检查新增清单文本。

### 任务 2：裁切可复用组件并生成 Cocos 元数据

**文件：**
- 新增：`apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/lovart-20260911/components/**`
- 新增：`apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/lovart-20260911/generate-lovart-ui-assets.cjs`

- [ ] 将按钮、牌、道具、角色和页面组件从总图裁成独立 PNG。
- [ ] 为每个裁切图生成符合 Cocos 资源目录约定的 `.meta`，保证 `/spriteFrame` 路径可加载。
- [ ] 生成 manifest 中的尺寸、来源、裁切矩形和 `sliced` 标记。
- [ ] 脚本重复运行结果保持稳定，输出不依赖随机数或当前时间。

### 任务 3：新增 Lovart Catalog 和兼容映射

**文件：**
- 新增：`assets/scripts/assets/HulebuLovartUiCatalog.ts`
- 修改：`assets/scripts/assets/HulebuV3UiCatalog.ts`
- 修改：`assets/scripts/assets/HulebuFormalUiCatalog.ts`

- [ ] 集中导出页面背景、通用按钮、卡片、HUD、局内组件、麻将牌和奖励素材路径。
- [ ] 将现有 V3 页面背景和核心通用组件映射到 Lovart 版本，保留旧 key 形状。
- [ ] 将正式 Catalog 的局内背景和可替换组件映射到 Lovart 版本，不改变其他脚本调用方式。

### 任务 4：资源契约测试

**文件：**
- 新增：`packages/shared/src/hulebu-lovart-ui.test.ts`

- [ ] 断言所有页面背景与关键组件 key 存在。
- [ ] 断言 Catalog 引用的 PNG/WebP 和 `.meta` 文件存在。
- [ ] 断言旧 Catalog 导出的关键字段仍存在，防止运行时编译断裂。
- [ ] 先运行测试确认缺少新 Catalog/资源时失败，再补实现后运行通过。

### 任务 5：文档和验证

- [ ] 更新 `docs/modules/mahjong-roguelike/PROGRESS.md` 与 `HANDOFF.md` 的资源版本说明。
- [ ] 运行 `npm exec -w packages/shared vitest -- run hulebu-lovart-ui`。
- [ ] 运行 `npm exec -w packages/shared vitest -- run mahjong-cocos-project` 并记录既有失败。
- [ ] 运行 Cocos TypeScript 检查、`npm run docs:sync` 和 `git diff --check`。
- [ ] 运行正式构建并检查 `390x844` 与宽窗口页面。
