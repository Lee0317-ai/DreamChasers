# T298：胡了卜 Lovart UI 整体迁移

- 任务编号：T298
- 负责人：Lee
- 日期：2026-09-11
- 优先级：P1
- 状态：待验收
- 依赖：T271、T273、T274、T275、T277；资源接入需避开 T297 当前锁定范围
- 背景：用户提供 /Users/lee/Downloads/export (1).zip，其中包含一套新的胡了卜登入、局外、局内和组件视觉。现有 Cocos 虽已接入上一版正式 UI，但整体仍需要迁移到 Lovart 新稿。
- 目标：在不破坏玩法、存档、中文动态文字和已有反馈表现的前提下，将 Lovart 视觉应用到胡了卜整体页面。
- 允许修改文件：
  - apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/lovart-20260911/**
  - apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuLovartUiCatalog.ts
  - apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuV3UiCatalog.ts
  - apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuFormalUiCatalog.ts
  - apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts
  - packages/shared/src/hulebu-lovart-ui.test.ts
  - apps/game/mahjong-roguelike/scripts/generate-hulebu-lovart-ui-assets.cjs
  - T298 任务、领取、进展、完成文档和 docs:sync 自动摘要
- 不修改文件：
  - apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/audio/**
  - apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/audio/m2/**
  - 玩法规则、计分、关卡、存档、Web Demo、横屏逻辑和小游戏 SDK
- 实现方式：
  1. 解压并归档 Lovart 导出资源，保留原始来源清单。
  2. 对组件总图进行确定性裁切，生成独立 SpriteFrame 资源和 Cocos .meta。
  3. 新增 Lovart Catalog，集中维护页面背景、按钮、卡片、HUD、局内组件和奖励素材路径。
  4. 让现有 V3/正式 Catalog 兼容映射到 Lovart 资源，优先不改运行时控制器。
  5. 用契约测试检查关键页面资源键、资源存在性和旧逻辑引用没有断裂。
- 验收标准：
  - 所有目标页面都能解析到 Lovart 背景或组件资源。
  - 登入、大厅、模式、地图、成长、图鉴、事件、奖励、结算和局内页面在 390x844 下无黑边和明显拉伸。
  - 中文由 Label 渲染，未出现整屏稿文字与动态文字重叠。
  - 大厅退出入口、模式入口、地图节点、奖励确认和局内动作按钮仍保持可点击。
  - 不覆盖现有 t291、t293、component-pack-v3 和 T297 音频资源。
- 验证方式：
  - npm exec -w packages/shared vitest -- run hulebu-lovart-ui
  - npm exec -w packages/shared vitest -- run mahjong-cocos-project
  - npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json
  - npm run docs:sync
  - git diff --check
  - Cocos production build；390x844 和宽窗口逐页检查
- 当前边界：T297 只修改独立音频目录，未占用 `GameSceneController.ts`；T298 可在保留既有 T296/T297 改动的前提下，补充页面背景按阶段选择和 Lovart 组件接线。
- 已完成：Lovart Catalog、页面背景选择、奖励图标和事件页组件接线；事件页新增 `event` 背景映射，并改为卡片式动态选项，保留 Label 文案和原有点击流程。
- 已验证：`hulebu-lovart-ui` 5/5 通过；Cocos TypeScript 检查通过；`git diff --check` 通过。
- 当前阻塞：production build 仍受 dirty-input 门禁拦截，尚未进行正式包和浏览器逐页验收。

## 2026-09-15 局外回归修复

- 2026-09-16 继续：真实玩家路径确认回退后的 component-pack-v3 多槽/多栏图与局外单行布局不匹配，取消按钮带黑底。恢复经检查的玉桌按钮、单卡底板、T293 独立入口和背景；追加 bootstrap/HulebuSampleSceneModel.ts 与局外专项测试范围，以手机和桌面实测验收。不重做玩法、不动音频动画。

- 用户反馈新 UI 接入后效果退化，继续在 T298 范围处理，负责人 Lee。
- 核对原图发现 Lovart 大厅背景已包含头像、横条和底部导航，叠加旧布局中的可交互组件会重复；大厅主线插画和入口图标还被错误映射为通用卡片。
- 恢复玉桌基础按钮、卡片、货币框，以及 T293 大厅独立背景、主线插画、横条、入口图标和导航底图。登录与其他局外菜单使用原玉桌纯背景。
- 本轮不改奖励、事件、胜负结算和牌局的背景分支，不改牌局资源、音效、胡杠动画、玩法或存档；后续逐页验收再处理这些页面。
- 新增真实 Catalog 路径及文件存在性回归测试，已观察修复前失败、修复后通过。6 个相关测试文件共 84 项通过；之前一次简称过滤仅跑到 1 个测试文件，不作为完整回归依据。
- 针对 2026-09-15 提供的牌局截图继续回退：`HulebuV3UiCatalog` 与 `HulebuFormalUiCatalog` 恢复到 Lovart 之前的 `component-pack-v3/formal-v1` 运行时资源；牌局背景恢复 `backgrounds/gameplay`，局外背景恢复原有标题/地图/结果背景。
- 7456 预览连接被拒绝；尝试 Creator 打开项目仍停留启动提示，Dashboard 显示工程已打开但没有可访问的预览。未完成新画面的桌面/移动视觉验收，任务保持待验收。
- Cocos 加载错误修复：已将含 `node:fs`、`node:path`、`node:crypto` 的 Lovart 资源生成器移出 `assets/resources`，迁移到 `apps/game/mahjong-roguelike/scripts/generate-hulebu-lovart-ui-assets.cjs`，并将输出根目录显式指回 Cocos 资源目录；新增资产契约扫描，禁止 Cocos `assets` 内出现 Node/Vitest 工具脚本。
- 本次验证：生成器可重新产出 11 个页面背景、14 个组件和 35 个麻将牌资源；`hulebu-lovart-ui` 6/6、组合反馈 4/4、Cocos TypeScript 检查通过。
- 下一步：待工作区形成正式提交快照后，重跑 production build、390x844 和宽窗口逐页验收。
