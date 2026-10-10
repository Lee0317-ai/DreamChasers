# T291：胡了卜登入页与牌局精灵引导体验

- 任务编号：T291
- 负责人：Lee
- 状态：进行中（静态 UI 接入完成，精灵多帧动画待接入）
- 优先级：P0
- 目标：从登入页开始收口完整 UI 体验，并把粉色球形胡萝卜精灵接入登入页、新手牌局和关键状态气泡。
- 认证边界：微信环境预留 `wx.login → 后端换取会话 → 云端进度恢复`；当前 Cocos Web 预览使用模拟认证适配器，游客试玩保留本地存档。
- 精灵边界：第一轮复用已确认的 idle/guide/think/happy/failed 透明 PNG，通过 Cocos tween 做轻量浮动；后续用 `generate2dsprite` 为每个状态生成独立 2x2 多帧动画表。
- 允许修改文件：`apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/**` 中登入/提示/表现层文件、`assets/resources/ui/hulebu/**` 的精灵与气泡资源映射、相关共享测试、T291 文档分片和模块进展。
- 禁止修改文件：麻将规则、关卡/奖励配置、微信 AppSecret、正式后端密钥、Web Demo 玩法逻辑。
- 验证命令：Cocos 项目测试、登入/大厅/牌局浏览器截图、气泡触发回归、`git diff --check`、exact-commit production build。
- 缺失生图资源：见 `docs/modules/mahjong-roguelike/UI_MISSING_ASSETS_T291.md`。另一个生图会话应优先完成 P0，不重复生成已有 v3 资源。
- 本阶段已接入：`output/hulebu-ui-design-v2/t291-missing-assets/normalized/` 30 张基础图和 `normalized/states/` 17 张状态图已复制到 Cocos `assets/resources/ui/hulebu/t291/`，并由 Creator 生成 `.meta`。
- 本阶段未完成：`mascot-*-sheet.png` 多帧动画尚未生成/接入，当前继续使用 5 张静态精灵状态和轻量 Tween。

## 2026-08-19 生图进展

- 已按 T291 清单生成 30 张 UI 母版，源稿位于 output/hulebu-ui-design-v2/t291-missing-assets/images/raw/，提示词位于 prompts/。
- 已完成软色键去背、暗色背景洪泛清理和固定尺寸标准化，成品位于 normalized/；当前通过 QC 的母版为 30 张。
- 已从登入按钮、吃/碰/杠/补杠/胡动作按钮和洗牌/撤回/看山/弃牌工具按钮派生 17 张 pressed/disabled 状态，位于 normalized/states/。
- 已生成预览：previews/t291-login-flow-preview.png、previews/t291-gameplay-bubble-preview.png、previews/t291-state-assets-preview.png。
- 精灵 2x2 动画尚未在本轮生成，按清单继续走 generate2dsprite；当前仍未接入 Cocos runtime。

## 2026-08-19 Cocos 首页收口

- 正式场景启动优先进入登入页，不再被编辑器样例牌局抢占首屏。
- 游客试玩和微信试玩按钮接入预览认证适配器；游客点击后可进入大厅。
- 大厅主线、各种模式、成就图鉴、局外成长和重玩新手入口继续复用 T291 资源。
- 动态登入/大厅/地图入口绑定 Cocos `Button`，桌面鼠标与移动触摸均使用同一点击路径。
- exact-commit 构建与 verify-only 已通过，当前构建提交为 `5631aeb0cce00622ea2977e04cd74adc9a3d81c6`。
- 遗留：主线地图节点视觉仍需单独做一次 390×844 细节验收；精灵多帧动画仍待 `generate2dsprite` 阶段接入。

## 2026-08-21 局外中文 UI 重排

- 按 Lee 选定的“旅程卷轴”方向重做登入、大厅、模式、主线地图、局外成长和成就图鉴的表现层布局，中文内容全部由 Cocos Label 运行时渲染。
- 登录页收成单主按钮和游客次入口；大厅围绕继续本轮、主线、模式、图鉴、成长形成明确层级；地图、成长、图鉴都改用统一顶部信息和内容区块。
- 新增局外统一提示弹层，用于登录连接、本地档案兜底等信息，不再依赖临时堆叠文案。
- 当前已通过 Cocos TypeScript 和 `packages/shared/src/mahjong-cocos-project.test.ts` 48/48；production build 暂被工作区既有未提交改动触发的脏快照门禁阻塞。

### 2026-08-21 复审修复：坐标漂移与剩余弹层

- 复审截图发现所有局外按钮点击漂移（点击点与命中目标偏移约 (95,170) 像素）。根因：场景自带 \`Camera\`（orthoHeight 10，位于 (-100,-100)）也渲染 UI 层并主导点击拾取；已在 \`ensureRuntimeCamera\` 中禁用该场景相机，并把 Canvas 节点位置归位，使 RuntimeCamera 成为唯一 UI 渲染/拾取来源。
- 高阶周目、高阶能力、本局流派三个开局前弹层同步换成局外统一的新样式（左标头、统一卡片、统一背景），不再使用旧的玉瓷面板。
- 高阶周目/高阶能力/流派页背景统一为荷塘背景；大厅底部导航可点（大厅/模式/图鉴/成长）。
- 验证：\`npx tsc --noEmit\` 通过、\`packages/shared/src/mahjong-cocos-project.test.ts\` 48/48 通过；临时干净 worktree 全量 production build 通过（buildId \`d699e490b03f-20260821T043710Z\`）；Playwright 全流程截图复核通过：标题、登录提示、大厅、主线地图、流派选择、模式、高阶周目、局外成长、成就图鉴均渲染正确、点击无漂移、控制台无错误。

### 2026-08-21 接入 UI 底图与背景铺满

- 修复局外背景在比设计稿宽的模拟器/画布上右侧露黑边：`drawMetaFlowBackdrop` 原先把非结算页背景写死成 390×844，现改为始终按 `layout.cssWidth/cssHeight`（与 `layout.width/height` 取大者）铺满，任何视口都不再露黑。
- 局外页面此前全是 Graphics 画的素色文本框，生成的 UI 图只接了结算/地图。现把登录、大厅、模式、主线流派、高阶、局外成长、成就图鉴的卡片/按钮/面板统一接入干净玩具陶瓷底图（`component-pack-v3` 的 mode-card 横卡、upgrade-card 竖卡、btn-confirm 胶囊、hud/currency-plaque 铜钱条、panels/bottom-nav-frame 底部导航；登录用 t291 的 login-wechat/login-guest/login-status/mascot-login-pedestal）。
- 新增 `applyMetaFlowArt`：在按钮/卡片节点下插入置底的独立 Art 子 Sprite（SIMPLE 拉伸），隐藏 Graphics 素色底，保留 Button 命中区与 Label 文字层。精灵图 .meta 无九宫格 border，SLICED 会渲染为空，故统一走 SIMPLE；返回类按钮弃用圆形 btn-back（扁矩形下变深色块），改用 btn-confirm 胶囊。
- 未采用 t291 繁复山水场景入口卡（lobby-entry-*），与 Lee 认可的干净方向不一致；文字仍全部由 Cocos Label 运行时渲染，底图不带字。
- 验证：`npx tsc --noEmit` 通过、`packages/shared/src/mahjong-cocos-project.test.ts` 48/48 通过；临时干净 worktree 全量 production build 通过；Playwright 全流程截图复核登录、大厅、模式、流派、高阶、成长、图鉴均带底图渲染、控制台无错误、无背景黑边。

### 2026-08-21 修复编辑器模拟器背景黑边

- Lee 在 Cocos Creator 编辑器预览（iPhone 12 竖屏）实测：背景图只铺左上、右下大片深色。根因是 SHOW_ALL 下 `view.getVisibleSize()` 返回的是适配后的可见设计尺寸（如 390×530），小于物理 canvas（如 585×796 CSS），导致 Canvas 节点、相机 orthoHeight、背景图都只覆盖可见区，其余区域露出相机 clearColor 深色。
- 修复：`resolveHulebuRuntimeLayout` 改为按 canvas CSS 尺寸与 390×844 设计适配比例反推全 canvas 设计尺寸（`fitScale = min(cssW/390, cssH/844)`，`fullWidth/fullHeight = css/fitScale`），`layout.width/height` 取 visibleSize 与全 canvas 的较大者。Canvas 节点、运行时相机、局外背景随之铺满整个屏幕，不再露黑边。
- `drawMetaFlowBackdrop` 背景图改用 `layout.width/height`（此时已是全 canvas 尺寸）直接铺满，去掉此前的 cssWidth 混用写法。
- 同步更新守护测试 `mahjong-cocos-project.test.ts` 对 width/height 计算式的断言。
- 验证：`npx tsc --noEmit` 通过、`packages/shared/src/mahjong-cocos-project.test.ts` 48/48 通过；临时干净 worktree 全量 production build 通过（buildId `ac520c586cc5-20260821T082454Z`）；Playwright 在 390×844、520×1100(dpr2) 两种视口复核，背景铺满无黑边、内容居中、按钮底图正常、控制台无错误。
- 备注：Cocos Creator 编辑器实时预览（7456）有编译缓存，需强刷或重启预览才能看到最新效果；正式发布走 production build 已确认铺满。

## 2026-08-24 玉牌桌案局外 UI 重设计

- 按 Lee 选定的第 2 套“玉牌桌案”方向，统一重做登入、大厅、模式、高阶周目、局外成长、成就图鉴和局外提示弹层。视觉语言固定为深玉绿桌案、暖象牙纸面、珊瑚红主按钮、少量黄铜边框和麻将牌核心视觉，中文继续由 Cocos `Label` 渲染。
- 新增 `t291-jade-table` 资源组，包含整屏背景、主按钮、次按钮、横向卡片、铜钱牌匾和底部导航；运行时通过 `HulebuV3UiCatalog.jadeTable` 统一引用。
- 登入页移除旧黑色精灵承托台，改为胡萝卜精灵与三张正式麻将牌组合；大厅、模式、高阶和成长页全部改用横向玉牌卡，图鉴页拆为本轮、成长、模式、图鉴、账号五张信息卡。
- 修正图鉴“模式进度”长文案越界：四种模式拆成四行短摘要，并为该卡单独设置标题和详情排版参数。
- 诊断构建日志显示 `build Task (web-mobile) Finished`；Creator CLI 仍按既有行为返回 36。浏览器复核登入、大厅、模式、高阶、成长、图鉴，控制台无 warning/error，背景无黑边，520×1100 下完整铺满。
- 验证通过：`npx vitest run packages/shared/src/mahjong-cocos-project.test.ts`（49/49）、Cocos TypeScript、`git diff --check`。T291 仍保留精灵 2x2 多帧动画这一项未完成。

### 2026-08-24 登入页实机布局修正

- 根据 Creator 模拟器实机截图修复登入内容在部分浏览器可用高度下向上漂移、标题被裁切的问题。根因是运行布局把 SHOW_ALL 的完整物理画布尺寸直接当作交互内容尺寸，背景虽然铺满，但标题、角色和按钮的设计坐标随画布高度变化。
- `resolveHulebuRuntimeLayout` 现重新以 `view.getVisibleSize()` 作为内容坐标系，另用 `backdropWidth/backdropHeight` 保存完整画布覆盖尺寸；`drawMetaFlowBackdrop` 只让背景使用完整覆盖尺寸，所有前景 UI 保持在真实可见区。
- 登入页收紧为品牌、角色牌组、登录操作三段式：标题下移并保留金色分隔线，缩小麻将牌与精灵组合，主次按钮上移，去掉低对比度装饰字。
- 布局探测改用 `screen.windowSize`，不再触发 `view.getFrameSize()` 弃用警告。Creator 390×844 预览复核标题完整、背景无黑边，控制台无 warning/error。

### 2026-08-24 局外前景居中坐标修正

- 继续根据 Creator 短竖屏截图修复“整张界面放大并偏在左上角”。根因是 SHOW_ALL 在短视口下会把可见设计宽度扩展到 390 以上，而局外元素仍按固定 390×844 坐标编写；此前使用扩展后的宽高执行 `centerLayoutX/Y`，导致所有前景统一左移、上移。
- `resolveHulebuRuntimeLayout` 现把前景内容坐标固定为按比例缩放后的 390×844；`backdropWidth/backdropHeight` 单独承接 SHOW_ALL 扩展区域。运行时相机使用背景高度覆盖整个画布，前景继续以 195/422 为设计中心。
- 新增共享静态回归断言，锁定前景尺寸来源与相机覆盖尺寸，避免后续再次把扩展可见区混入前景坐标。
- 验证：共享测试 49/49、Cocos TypeScript、隔离副本 web-mobile 构建通过；内置浏览器在 390×641、390×844、1280×720 三种视口复核，标题、角色牌组、按钮保持同轴居中，背景完整铺满。

### 2026-08-24 玉牌桌案两侧装饰恢复

- 根据 Lee 最新截图修复前景居中后两侧玉石边框、花枝、挂坠和底部摆件缺失。根因是短竖屏 SHOW_ALL 会扩展相机可见宽度，而背景美术曾跟随扩展尺寸拉伸，导致原始装饰构图被裁切或推离可视区。
- 局外背景拆为两层：`MetaFlowBackdrop` 使用 `backdropWidth/backdropHeight` 铺满扩展画布，`MetaFlowScene` 始终保持按比例缩放的 390×844 原始构图并居中；前景标题、角色牌组和按钮坐标不再调整。
- 普通局外页底板改为不透明暖象牙色 `Color(250, 239, 218, 255)`，避免扩展区域露出相机深色 clearColor。
- 验证：共享测试 49/49、Cocos TypeScript、隔离副本 web-mobile 构建通过；内置浏览器在 390×641、390×844、1280×720 三种视口复核，两侧装饰完整、扩展区域无黑边、控制台无 warning/error。

### 2026-08-24 宽屏留白与登入崩溃修复

- 宽屏 SHOW_ALL 扩展区域从暖象牙色改为不透明深玉绿 `Color(24, 87, 65, 255)`，保留中央 390×844 原始装饰构图，同时让画布两侧成为玉石桌案延展，不再表现为白色留白。
- 修复点击登入后 `UITransform.setContentSize` 读取空尺寸报错。根因是登入提示弹层重建 overlay 后，旧背景节点已销毁，但旧的异步 `resources.load` 回调仍继续写入其 `UITransform`；背景回调现通过 `safeApplySpriteFrame` 验证节点和 Sprite 仍有效，失效时立即退出。
- 验证：共享测试 49/49、Cocos TypeScript、`git diff --check`、隔离副本 web-mobile 构建通过；1280×720 构建实测点击微信登入进入大厅，控制台无 warning/error。

### 2026-08-25 大厅主旅程与快捷入口重排

- 按 Lee 确认的方向重做登录后大厅：主线闯关提升为单张大型主旅程卡，挑战模式、成就图鉴、局外成长和新手教学收成 2×2 快捷入口，底部导航保留大厅选中态。
- 主旅程节点固定为 `LobbyPrimaryJourney`，是否显示“继续本轮”由存档状态和点击处理决定，不再动态改回旧大厅节点名。
- 快捷入口复用 T291 模式、图鉴、成长插画；教学入口使用引导精灵。实机复核中发现左上身份区和“更多玩法”标题把中心坐标误当左边距，已调整文字中心位置，390×844 下不再裁切。
- 390×844 实测登录、模式、图鉴、成长和教学入口均可进入目标页面；1280×720 下中央 390×844 原始构图保持居中，两侧为深玉绿桌案延展，控制台无 warning/error。截图：`.codex-tmp/t291-lobby-mobile-final.png`、`.codex-tmp/t291-lobby-desktop-final.png`。
- 验证通过：`npm test -w packages/shared -- --run src/mahjong-cocos-project.test.ts`（49/49）、Cocos TypeScript、`git diff --check`、隔离副本 web-mobile 诊断构建。Creator 日志包含 `build Task (web-mobile) Finished`，CLI 仍按既有行为返回 36；正式发布构建被工作区既有脏输入门禁拒绝，本轮未清理或覆盖这些改动。
