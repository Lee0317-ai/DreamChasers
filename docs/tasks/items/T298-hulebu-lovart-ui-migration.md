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

## 2026-10-10 验收修复与正式包逐页验收

- 构建卡点定位：本机 shell 环境里 `ELECTRON_RUN_AS_NODE=1` 泄漏进 Creator 子进程，把 Creator 当成 Node 运行，导致 `--project` 报 bad option、构建产物为空。构建命令需用 `env -u ELECTRON_RUN_AS_NODE` 前缀运行；这不是仓库代码问题。
- 修复一（背景分支）：`resolveMetaFlowBackgroundSprite` 之前只处理 title/lobby/map/cleared/failed/playing，模式、图鉴、成长、事件、奖励、高阶、流派页全部落到 `backgrounds/loading`；loading 图底部烘焙了一根白色进度条，与页面底部“返回大厅”按钮叠加成断裂白条。现已按 phase 分别路由到玉桌纯背景（V3 catalog 的 modes/collection/growth/event/reward 键），loading 图不再进入交互页面；宽屏填充色同步改为米色 (240,232,212)。
- 修复二（secondaryButton 回归）：今天 0a1d9dff 把 `jadeTable.secondaryButton` 改成 `t293-lobby/entry-bar`（全宽横条带左圆圈右箭头），70x30“退出”和次级按钮被压出白圈。已恢复为 `t291-jade-table/button-secondary` 干净按钮；四个“返回大厅”仍保留 `lobby.entryBar` 横条设计（168x46 下完整可读）。
- 修复三（微信登录文字）：奶油色按钮图上用近白色 PRIMARY_TEXT 导致文字不可读，改为深绿 TITLE。
- 修复四（宽屏裁切）：工程 `designResolution` 未显式声明适配，Creator 3.8 默认产出 FIXED_WIDTH（policy 4），宽窗口可见区域被裁成 390x232，标题和底部按钮丢失；同时 T065 遗留的 GameDiv CSS 竖条与引擎按窗口渲染的缓冲不一致造成二次压缩。已把 `settings/v2/packages/project.json` 改为 fitWidth+fitHeight（SHOW_ALL），并移除 GameDiv 竖条 clamp，宽屏下完整 390x844 构图居中、两侧由 cover 背景填充，无黑边无变形。
- 文件范围追加：`settings/v2/packages/project.json`（适配策略修复必需，属 RELEASE_SOURCE_INPUTS）、`packages/shared/src/mahjong-cocos-project.test.ts`（同步适配断言）。
- 正式包验收：build `56ae9387ead7-20261010T041717Z` 通过（sourceState clean、typecheck、5 条 smoke 200）。390x844 逐页截图验收：登录（微信文字可读）、大厅（退出按钮干净）、模式、图鉴、成长、章节地图、流派选择、局内 1-1、新手教学页均无黑边/断裂/拉伸；宽窗口 1280x760 登录和大厅完整居中显示。局内点击入槽、卡槽牌面、余牌计数、教学引导更新均正常。截图存于 tmp/t298/（tmp 不入库）。
- 验证结果：`hulebu-lovart-ui` 11/11、`mahjong-cocos-project` 52/52、`hulebu-cocos-combo-feedback` 4/4、Cocos tsc 通过。
- 遗留：事件/奖励/结算页正式包未实机触发（正式包无 debug 跳关，需玩到第 3 关奖励节点），其背景分支与已验收页面共用同一渲染路径；局内牌山偏小偏低的布局调优、card-panel 玉圆钮内无图标，留待后续美术迭代。

## 2026-10-10 下午：正式包自动通关验收（登录→奖励页全链路）

- 新增零依赖 CDP 通关驱动（tmp/pw-acceptance/playthrough.mjs，不入库）：headless Chrome 390x844，通过场景内 GameSceneController 实例驱动真实规则选牌/组合/领奖，自动打穿第 1-3 关（碰/吃/杠教学）并到达第 3 关后的奖励三选一页面。
- 验收新覆盖：通关结算页、奖励三选一（含选中态、已选择提示、确认后进入第 4 关）。过程中 solver 触发过满槽救场、撤回、洗牌、河牌弃牌和残局收官，机制均正常响应。
- 新发现并修复三个真实 UI 缺陷：
  1. 通关/失败页横幅标题文字为浅金色 (255,238,190)，印在奶油色横幅图上不可读，改深绿/深棕。
  2. 奖励页确认按钮无图案：Lovart Catalog 的 buttons.primary/secondary/compact 与 panels.card 指向不存在的 `components/greenCard|lightCard|longBar`，实际文件名是 `frameworkGreenCard|frameworkLightCard|frameworkLongBar`；修复后确认按钮显示绿色玉质底图。
  3. 奖励页“三选一”副标题被标题牌遮挡半行，y 从 150 上移到 172。
- 新补契约测试：Lovart Catalog 所有 sprite 路径必须解析到真实 PNG（防止再次出现同名不同款的引用漂移），12/12 通过。
- 遗留：事件页与整局结算页正式包端对端未走到（事件在第 6 关前，solver 未过第 4 关胡教学——胡需要 3+3+2 构造，超出贪心 solver 能力）；奖励卡片奖励名文字与卡片装饰横带轻微重叠（可读，待美术对底图校准）；T299 实体手机听感未验。

## 2026-10-10 晚：剩余页面全部验收 + 浅金标题字清零

- 通过生产代码路径 startNextLevel(6)（在 encounterCleared 阶段合法流转到 eventChoice）验收到第 6 层真实事件页：碰口留手/旧牌匣/暗灯牌局三张卡片选项完整可读，事件池数据正确。
- 修复剩余全部浅金标题字（原 (255,238,190) 系印在奶油/浅色底图上不可读）：事件页标题、整局通关页主标题与丝带文案、记牌器展开面板标题、记牌器余牌数字（数字改深棕、0 保留灰色弱化）。收起态深绿牌匾上的浅金字与深绿横条文案确认为正确设计，保留。
- 奖励卡片奖励名移入卡片奶油框、详情移入底部区，压带问题解决。
- 验收页面覆盖：登录、大厅、模式、图鉴、成长、地图、流派、局内、教学、通关结算、奖励三选一、事件三选一、记牌器展开态；整局通关页颜色修复与通关页同图同字模式（实机触发留待全主线通关）。
- 正式包 build 694f18c6（最终）通过；截图存 tmp/t300/。
- 遗留：T299 实体手机听感；整局通关页实机触发；局内牌山偏小偏低的布局调优。
