# T301：胡了卜成品核验与核心规则回归修复

- 任务编号：T301
- 负责人：Lee
- 日期：2026-11-09
- 更新：2026-11-11
- 状态：进行中
- 优先级：P0
- 依赖：沿用 T243 正式构建门禁与 T244 存档契约；T299 已释放 Controller。账号、每日/高阶终点、无尽收益公式及微信交付边界待确认。
- 目标：盘清缺口、确定两天成品范围，修复已确认规则并完成可重复的正式包验收；不将局部完成描述为整个游戏已完成。
- 主要文件范围：Cocos runtime、领域会话/契约、Controller 规则/存档/结算/升级接线、BoardLayerBinder 输入坐标换算、两份旧 Web HTML 的终章牌组未定义调用、对应 shared 回归测试、T301 分片、模块进展/交接、个人进展和核验 HTML；不涉及 UI、音频与其他 Web 生产逻辑。
- 允许修改：
  - `apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuRuntimeState.ts`
  - `apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/domain/GameSession.ts`、`GameContracts.ts`
  - `apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/domain/RunStateMachine.ts` 的奖励后进入事件合法边；仅补既有第 9→10、13→14 关串联，不改玩法规则
  - `apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts` 的规则、存档、结算检查点与重试、无效升级接线
  - `apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/BoardLayerBinder.ts` 的画布输入坐标换算与同次松手事件穿透保护；不改布局或牌面表现
  - `packages/shared/src/hulebu-cocos-domain.test.ts` 与相关 Cocos 回归测试；仅在已确认陈旧断言时调整既有测试
  - `packages/shared/src/mahjong-config.test.ts` 的已确认陈旧 DOM 采集、事件前置与调参模式夹具；保留目标、金额、幂等和听牌高亮断言，保留真实 Web 异常为失败，不注入假生产函数、不跳过用例
  - `apps/game/mahjong-roguelike/prototypes/config-playable/index.html`、`apps/web/public/games/hulebu-demo/index.html` 的 `getFinalBossPack` 未定义调用最小修复，以及对应 shared 回归测试；2026-11-11 经 Lee“继续吧”授权，复用真实逻辑并保持副本一致
  - T301 分片、`docs/modules/mahjong-roguelike/PROGRESS.md`、`HANDOFF.md`、当天进展、完成记录及核验 HTML
- 禁止修改：UI 资源和视觉布局、音频服务/资源/生成器、关卡配置与未确认模式规则、上述未定义调用以外的 Web Demo 生产代码、其他模块、未跟踪 `canvas/`。
- 共享边界：T299 已释放 Controller；T298 的既有视觉与音频接线保留，T300 音频生成范围不重叠。
- 步骤与验收：
  1. 正式包真实点击首关、下一关、刷新与显式恢复；保留截图和错误记录。
  2. 先写失败测试，再修复八张胡牌顺序无关、D016 救场及按轮消耗存档、无效牌河升级不扣费。
  3. 运行 shared 全套、Cocos 类型检查、正式构建和 verify-build；手机/桌面复测，记录所有未通过项。
  4. 输出两天收口 HTML，明确账号、模式终点与微信发布待确认项。
  5. 修复 1280x900 宽屏下亮牌点击错位；通过真实鼠标、390x844 触摸及锁牌无操作回归。
  6. 修复事件卡进入关卡和大厅续局时，同次 DOM 松手事件误选新展示棋盘的牌；验证开局空槽、续局状态不变、正常鼠标/触摸仍可选牌及监听解绑。
  7. 修复两份旧 Web 页面的终章牌组未定义调用；先复现红测，再验证专项及完整 shared 无失败、无同源未捕获异常，检查脚本语法及两个副本。
- 验证命令：`npm run test -w packages/shared`；`npx tsc -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json --noEmit`；`env -u ELECTRON_RUN_AS_NODE npm run game:hulebu:build -- --output-root <核验目录>`；对应 `game:hulebu:verify-build`；`npm run docs:sync`；`git diff --check`。
- 当前证据：2026-11-11 前段完整 shared 为 18 文件、659/659、失败 0、跳过 0、npm exit 0、JSON `success: true`；完整日志未报告未捕获异常，JSON 无该异常计数字段，不以字段缺失代替核验。结果为 `tmp/hulebu-release-audit-20261109/t301-shared-full-20261111-02.json/.log`，终章专项 28/28、input 27/27、domain 144/144、flow 70/70、rescue 30/30、scaffold 52/52 均包含在全套；Cocos tsc exit 0、发布专项 12/12 单列。本段未重跑自动化、未改生产代码。新增独立第 14–20 关真实 Coordinator 1025/1025 命令、真实领奖/事件/第 19 关续局，以及携 6 奖励的终局结算、回大厅和刷新证据，见 `t301-level14plus-browser-20261111-19.json`。本轮原档由独立 04 记录恢复；旧 05/08 报告及共用恢复 03 保留为历史。从第 1 关起的连续证据仍只有 1–4，独立片段不拼成连续 1–20，仍非最终包验收。

## 2026-11-11 核验记录

- 两份旧 Web HTML 各替换两处调用：`getFinalBossPack`、`getFinalBossTrialPhases` 从不存在的 `getCurrentFeaturedCombos(levelIndex)` 改为既有 `getFriendDemoFeaturedCombos(levelIndex)`。生产改动共四行，不改 UI、音画、关卡数值或模式规则；第 10 关奖励 180、重复奖励 0 等断言保留。
- 红测 `t301-web-final-boss-red-20261111-01.json` 为 26/27，真实复现未定义函数。修复并校准被异常阻断的陈旧断言后，`t301-web-final-boss-green-20261111-05.json` 为 27/27；补测前全套 `t301-shared-full-20261111-01.json` 为 658/658，仅作阶段记录。
- 补充副本字节一致测试，覆盖终章显式/默认关卡参数及主线、高阶、每日、无尽 Boss 入口。补测前两次 27/28 失败为每日阶段一致性的夹具假设错误，不是 Boss 入口错误：每日牌组的 `phases` 现有值为空，独立阶段函数返回四段，分别断言，不改生产规则。最终专项 `t301-web-final-boss-with-coverage-20261111-03.json` 为 28/28、exit 0。
- 最终完整回归为 `t301-shared-full-20261111-02.json/.log`：18 文件、659/659、失败 0、跳过 0、exit 0。发布专项 `t301-hulebu-publish-20261111-01.json/.log` 为 12/12，不计入 shared 659 项；类型检查 `t301-cocos-tsc-20261111-02.log` 为空且命令 exit 0。两份 HTML 的 SHA256 均为 `6a747499840818b75d860690e0986deaf53535926957e0b1b4947e79a2f342c4`，各 1 个内联脚本语法检查通过；证据 `t301-web-final-boss-copies-syntax-20261111-01.json`，本轮只读复查结果一致。
- 本日前段仅修复旧 Web 与回归，随后新增独立第 11–13→14 入口片段：真实 Coordinator 分别接受 109/125/117 条命令，以 970/1176/1128 分清台，终态与独立内存计划深相等、错误为空。真实鼠标领取第 13 关 `reserve_plus_1`、选择第 14 关 `old_tile_box` 后进入 playing；刷新后真实鼠标游客登录、从大厅继续，order、phase、runtime、coordinator、rewards、profile、eventSeenLevelOrders、pendingRewardLevelIndex、pendingEventLevelIndex、levelEventModifiers 共 10 个完整字段深相等。报告 `t301-level11plus-browser-20261111-05.json`，不与前序拼成连续 1–14。
- 前轮独立受控第 20 关（08 历史报告）：空 `eventSeenLevelOrders: []` 为明确测试前提，不是捕获历史。真实 Coordinator 169/169 命令接受，棋盘 0、主槽 3、revision 169、1612 分、关内铜钱 114，胡 7/杠 7/碰 9/吃 8，Boss 全目标完成；runtime、Coordinator 与内存计划深相等、错误为空。真实鼠标继续后测试档局外铜钱 200→320、最高主线 20，状态机及 Coordinator 为 settlement，场景 phase 此时仍为 cleared；runtime、活动快照、activeRun 主键与 tmp 清除，lastSettlement 为 mainline/reached20/earned120/pickedRewards2，检查点 `2026-11-11T03:12:32.048Z`。114 是关内铜钱，120 才是本次结算收入。报告 `t301-final20-browser-20261111-08.json`，不替代下述携 6 奖励的 14–20 关片段。
- 前轮 08 终局幂等与刷新：`continueAfterClear()` 两次及 `showRunCompleteOverlay()` 两次均为方法级调用，非鼠标双击；余额 320、所有 hulebu 存储字符串与 settlement 不变。真实鼠标回大厅显示“开始旅程”，刷新并真实游客登录后仍为 320/最高 20/同一 settlement/无活动档，错误为空。大厅只读 hydrate 曾短暂进行，已等 promise 完成；不外推真实账号或跨设备同步验收。
- 前轮两片段共用一次原档恢复：`t301-browser-original-save-restoration-20261111-03.json` 仅关联 05/08 历史报告。备份 `t301-level11plus-original-save-2026-11-11T02-32-36-212Z.json`，SHA256 `f51f00745fa53dda04cf298acd7caeb67a4432816a8f33eec2d394d078b33428`；原四键集合及字符串在 UTC 2026-11-11 03:20:19.448 恢复、03:20:52.076 刷新后、03:21:52.761 最终复查一致，测试新增键删除。钩子、临时 globals 及设备/输入/焦点模拟移除，1492×665、DPR 2、maxTouchPoints 0、标题截图已查看。该次只读复核未重新操作原档或独立重算原字符串；03 不作为下述新片段的恢复证明。
- 新增独立第 14–20 关片段：从另行备份后重建的第 14 关入口起，真实 Coordinator 依次接受 125/131/139/147/153/161/169 条命令，合计 1025/1025；全部清台且 Boss 目标完成，最终 runtime、Coordinator 与双次独立内存复放深相等，记录中的游戏错误为空。本片段未新增救场或工具使用。选牌不是全程鼠标，切关、奖励、事件和终局采用真实鼠标；不与旧片段拼成连续 1–20。
- 实际奖励与续局：第 16 关真实领取 `first_protect_shield`，shieldBonus 1→2、firstProtect false→true；第 18 关真实选择 `old_tile_box`，eventSeen 变为 `[6,8,10,14,18]`、undo +1。第 19 关真实刷新、游客登录和大厅续局，order、phase、runtime、coordinator、rewards、profile、eventSeenLevelOrders、pendingRewardLevelIndex、pendingEventLevelIndex、levelEventModifiers 十个完整字段深相等；随后真实领取 `coin_plus_20`，startingCoins 0→20，最终奖励数为 6。
- 携奖励终局：第 20 关起点保留完整事件史和 6 奖励，169/169 命令、1612 分、关内铜钱 134（包含起始 20 铜钱）、棋盘 0/主槽 3/revision169、胡7/杠7/碰9/吃8、Boss6/6。真实鼠标继续后局外 200→320、`bestMainlineLevel: 20`，runtime/活动快照/activeRun/tmp 清除；lastSettlement 检查点 `2026-11-11T08:10:41.244Z`、earned120、pickedRewards6。134 是关内铜钱，120 是局外结算收入；结算瞬间场景 cleared、状态机和 Coordinator settlement 分开记录。方法级继续和终局弹层各重复两次，不改变余额、存储或结算，不能写作鼠标双击。
- 本轮终局真实回大厅、刷新后游客登录，320/最高20/同一 settlement/无活动档及所有 hulebu 存储深相等。刷新中 Creator 预览服务退出，出现连接拒绝和 System 未就绪；恢复现有工程预览服务后原标签重试成功，作为环境事件而非游戏失败记录。报告 `t301-level14plus-browser-20261111-19.json`，SHA256 `0b7c46e4025b6e720fa7169469484ff6e9f0d3619a557c442fb4445b171c4290`；工具超时、主机断言/绑定与报告追加语法事件单列，不以游戏错误为空宣称无工具异常。标题和刷新大厅截图已实际查看。
- 本轮独立原档恢复：`t301-original-save-restored-20261111-04.json`，SHA256 `c4f9d00b1a08aa4225eb6b28929f01d4e1d69146b027e5ad3a92cead5a7bbe32`，关联上述 19 报告。原备份 `t301-level14plus-original-save-2026-11-11T06-39-12-840Z.json`，SHA256 `c44f2767e01d1a5316c3957606580d7953f60c779b5b7bfffb81c7dfe87f5795`。原四键集合及字符串在 UTC 08:32:44.087 写回、刷新后和 08:35:51.541 最终检查均深相等，测试新增键清除；临时监听/globals 已移除，新文档钩子此前已移除，设备/触摸/鼠标转触摸/焦点模拟关闭。最终为 `HulebuGameScene/title`、1492×665、DPR2、maxTouchPoints0；04 标题截图已查看，当前无待恢复测试档。
- 已有乱序胡受控真实触摸证据 `t301-hu-browser-order-parity.json`：390×844、三种排列均为 120 分/3 铜钱/清槽/备用保留，重复触摸不加分，不等于自然游玩或最终包验收。独立只读复核确认上述 11–14、20 关及共用恢复关键记录一致，未修改文件或操作浏览器。
- 剩余验收：连续 1–20、新手全程、数值平衡、UI 音画及含修复的正式包；独立 14–20 已补证据，不再列为未验证。从第 1 关起的连续证据仍只有 1–4。手机顶部文字重叠、此前终关“下一层已经开启”、胜利徽记空白及部分大厅入口图片未显示均只记录；本轮刷新大厅三入口图片可见，不据此宣称资源稳定或 UI 通过。唯一正式包仍为 `65277a73db3f-20261109T145901Z`（473.5 MiB），不含修复；本段未构建，6 个 Cocos 构建输入仍 dirty，门禁未解除、未绕过、未提交、未推送。账号、每日/高阶终点、无尽收益和微信交付仍待原确认；T301 继续进行中，不建立整体完成记录。

## 2026-11-10 核验记录（历史快照，不作当前结论）

- 同次松手穿透修复：`BoardLayerBinder` 在 DOM capture 记录棋盘 revision，使用 WeakMap 同时保护 DOM fallback，并以 scalar revision 保护 Cocos `handleBoardPointerEnd()`；棋盘刷新后拒绝旧输入，不改牌山布局。专项 `t301-cocos-input-path-red-20261110-01.json` 为 24/27，修后 `...-green-20261110-01.json` 为 27/27，已包含在最新完整全套。桌面事件卡进入第 8 关为 72 张空槽；桌面真实鼠标及手机真实触摸登录、续局后 runtime、奖励、profile 与 Coordinator 均深相等。两次手机正常触摸各只选一张，未被旧 revision 锁住；实际命中后绘制覆盖牌，不将其写成指定 tileId 命中通过。
- 新增独立 7→8→9 片段：从独立重建的第 7 关起点，真实 Coordinator 81 条命令清台，740 分、54 铜钱；第 8 关两次真实触摸后的 70 张棋盘、槽 2 张状态，经双次独立内存核验和输入/74 个生产文件哈希核对，真实 Coordinator 85/85 接受，752 分、57 铜钱、胡 3 杠 4 碰 4 吃 4，未使用救场或工具。最终 runtime、Coordinator 与内存结果深相等，错误为空。真实触摸继续后进入第 9 关 playing、78 张空槽、revision 0、0 分。日志 `t301-cocos-input-fix-browser-20261110-02.json`，续跑计划 `t301-level8-mobile-post-two-touch-continuation-20261110-02.json`。这是独立片段并包含刷新恢复，不是连续 1–9 或 20 关。
- 本次第 9 关续验：起点为 `t301-level9-actual-entry-input-20261110-03-v2.json`，初版 Set 序列化不完整，不作输入证据。核对完整上下文、输入与 74 个生产文件哈希后，真实 Coordinator 95/95 命令接受，910 分、63 铜钱，胡 4 杠 4 碰 5 吃 4，棋盘归零、未用救场或工具、错误为空。最终 runtime、Coordinator 与双次独立内存复放深相等。真实触摸继续、选择并确认 `vision_plus_1` 后进入第 10 关事件，再选择 `old_tile_box` 进入 `playing / 84 张 / 空槽 / revision 0 / 0 分`；奖励仅新增一次，护符累计消费 2、eventSeen `[6,8,10]`、undo 2、vision 2。日志仍为 `t301-cocos-input-fix-browser-20261110-02.json`；独立片段包含第 8 关刷新恢复，不是连续 1–10 或 20 关。已查看第 9 关清台、领奖、第 10 关事件及入口四张 `20261110-03` 截图。
- 新增独立第 10→11 关片段：从 `t301-level10-actual-entry-audit-20261110-01.json` 重建实际第 10 关入口，核对输入 SHA256 `cf7a9194b233093ba3e613481a08b7fd97bd82acfd1f53377041e0ab31b5cf13` 及 95 个源码文件哈希，双次独立内存复放一致。真实 Coordinator 103/103 命令接受，958 分、69 铜钱，胡 4 杠 4 碰 6 吃 5，棋盘归零且 Boss 目标完成；本片段未新增使用救场或工具，护符累计消费保持 2，错误为空；最终 runtime、Coordinator 与内存结果深相等。真实鼠标继续进入第 11 关 `playing / 90 张 / 空槽 / revision 0 / 0 分`，第 10 关没有领奖节点。390×844 刷新后真实触摸游客→大厅→续局，runtime、Coordinator、奖励、profile 和事件历史与刷新前深相等，90 张空槽、revision 0、错误为空。报告 `t301-level10-browser-continuation-20261110-04.json`，清台、第 11 关入口和手机续局三张截图已查看；这是独立片段，不与前序记录拼成连续 1–11 或 20 关。
- 最新原档恢复已完成：备份 `t301-level10-browser-original-save-2026-11-10T06-20-23-190Z.json` 的四键集合及字符串值在 UTC 2026-11-10 06:34:10.121 恢复，06:34:53.998 刷新后和 06:35:41.491 最终核对仍逐字一致。钩子为空，触摸、鼠标转触摸、焦点及设备模拟关闭；标题页 `HulebuGameScene/title`、1492×665、DPR 2、maxTouchPoints 0，已实际查看 `t301-level10-original-save-restored-loaded-20261110-04.png`。记录在上述第 10→11 关报告 `restoration`；当前无待恢复测试存档。UTC 04:44:06.900/04:44:36.541 的输入修复恢复记录及以下恢复仅作前轮历史。
- 新增视觉遗留：第 10 关手机顶部目标文字跨过分数与右栏、接近退出按钮，证据为 `t301-cocos-input-fix-browser-20261110-02.json.visualReview.unresolved`，不是第 10→11 关的 04 报告。UI 布局不在当前范围，只记录，未修改。
- 已实现：乱序八张胡；D016 备用/护符/首败保护救场、按轮消费、撤回和旧档兼容；无效牌河升级扣费前拒绝；宽屏画布点击坐标；事件 modifier 恢复；吉祥物节点销毁后的引用保护。保留现有视觉与音画接线。
- 结算持久化：增加检查点、奖励幂等与失败重试；成长和无尽等入口优先恢复待结算；拒绝迟到同步覆盖本地待结算，并修复迟到云检查点在非 settlement 阶段无法推进重试的问题。覆盖检查点保存、到账和清档各阶段失败后重试。
- 补杠重复候选：同牌面存在两组碰时，原实现对同一槽位牌重复生成 `bugang:<tileId>`，触发 Coordinator 的合法性拒绝。仅在 runtime 生成候选时按牌面去重，保留精确候选校验与补杠执行规则；两项回归覆盖单牌面直接执行，以及另一牌面并存时序列化、新 Session 按原 revision 恢复、精确选择且只升级对应碰。红测 `t301-bugang-duplicate-red.json` 为 142/144，均为重复候选异常；中间 `t301-bugang-final-click-green.json` 为 209/210，恢复夹具漏传 revision，不能作通过证据。补齐夹具后的 `t301-bugang-final-click-green-v2.json` 为 domain 144 + flow 66，共 210/210，通过项已计入最新完整全套。
- 第 7 关修后只读复放：保持原起点、完整上下文和 89 条命令，实际尝试 86 条、接受 85 条、拒绝 1 条。原零基 index84 补杠已直接执行且无异常；去重后仅有一个候选，旧 index85 的 `combo.choose` 因当前已是 `playing.idle` 被正确拒绝，index86–88 未执行。棋盘仍余 9 张，槽 5、备用 1、河 1；无 cleared/failed 事件，未清台。复放命令 exit 1 表示命令拒绝，不是通过记录；独立核验 exit 0 确认输入及生产源码哈希未变、前 84 步与旧结果一致。证据：`t301-level7-shadow-boundary-replay-after-bugang.json` 及 `...-verification.json`；未启动新搜索或操作浏览器存档。
- 另轮第 7 关边界续搜：从上述补杠后余 9 张的完整快照建立内存副本，使用既有 solver 的 3 个排序种子，各搜索 585 节点、最低余 6 张，均为 `not_found / allowed_commands_exhausted`。没有派发 Coordinator 命令，也没有浏览器或存档操作；原始快照、输入、solver 与生产哈希未变，随机调用为 0。此搜索排除撤回、洗牌和随机首败保护分支，不是不可解证明，不增加连续通关证据，也不计入当时 shared 641 项或当前 658 项。命令 `node tmp/hulebu-release-audit-20261109/t301-level7-post-bugang-continuation.mjs`，结果 `t301-level7-post-bugang-continuation-20261110.json`；exit 0 仅代表有界核验与保留检查完成，不代表清台。
- 最后点牌结算回归：前轮新增 14 项，使用真实第 20 关合法受控末态，经过 `handleTileClick → level.cleared → cleared 保存 → continueAfterClear → settlement`。在 cleared 已提交后，对临时检查点、主检查点、profile、settlement、progress、achievements 写入和 activeRun 清档七点分别注入故障，覆盖当场重试与新实例按 start 顺序预加载后恢复；检查点失败保留原 runtime/旧字节，其余失败保留待结算，最终 200→320、清档、重复操作不再加币。当时 flow 由 52 增至 66 项；这 14 项本身不覆盖末次点击保存失败，相关边界现由下述 4 项另补。
- 末次点牌保存失败验证：新增 4 项，在 `handleTileClick` 前分别注入 activeRun 临时键和主键写入失败，各覆盖当场重试与新 Controller 续局。失败不逃逸、不提前到账，旧主档保留；当场保留内存 cleared，继续操作在写入恢复后可重试。新实例当前加载最后成功的 playing 主档，真实重做末次点击后结算；测试允许合法 tmp cleared 恢复，不保证未提交动作持久化。最终 200→320、主档和 tmp 清除、重复操作不再加币。专项 `t301-final-click-pre-save-focused-20261110-01.json` 为 70/70、exit 0，完整全套已包含这 4 项；仅这 4 项验证阶段未发现或修复新生产 bug，不涵盖随后输入穿透修复，也不是浏览器连续 20 关通关证据。
- 迟到旧结算：`applyMergedAccountProgress()` 在写入前拒绝时间戳等于或早于最近结算检查点的合并结果，覆盖 A 完成→B 完成→购买升级→迟到 A，避免复活检查点或覆盖升级。红绿记录为 `t301-older-settlement-red.json`（48/50）与 `t301-older-settlement-green.json`（50/50）；独立只读评审及 7 项探针确认本地顺序 P1 可关闭。该结论依赖有效时间戳且本地时间不回拨，不覆盖缺标识旧档、不可解析时间或跨设备全量冲突解决。
- 浏览器受控证据：本地无尽 23 层上下文导入主线 20 关待结算后，恢复正确主线模式与奖励，铜钱 200→320，清除 activeRun，重复重试不再次发奖。这是受控上下文切换，不是真实账号或跨设备云同步验收。
- 主线可解性：20 关分别独立进行合法内存回放；不能据此声称连续 20 关、完整浏览器通关或数值平衡验收完成。
- 连续预览：本次第 1 关真实触摸以 3 碰 1 吃、94 分清台；第 2/3/4 关主体使用真实 Coordinator 合法命令回放 45/58/64 条，分别以 304/430/482 分清台，并真实点击继续进入第 5 关（playing、54 张、空槽）。全记录 188 条命令均接受、错误为空，三次救场与预测一致。第三关真实选择并确认 `shield_plus_1`；第四关真实选两张 6 条后刷新，经游客和大厅继续，runtime、奖励、profile 逐字一致。此为连续 1–4 关及第 5 关入口证据，不是全程触摸、连续 20 关或数值平衡验收。日志：`tmp/hulebu-release-audit-20261109/t301-continuous-run.json`。
- 第四关搜索：使用真实完整流派、奖励和 modifier 上下文，在不修改现场的前提下，63 节点、25.6 ms 找到 64 条命令；第 31/32 条（零起算）为弃牌提示和 `slotIndex: 1` 选择。补充独立回放脚本门禁桩测试 16/16，覆盖无提示、非法/重复候选、漏选及弃牌整数范围和合法链；保存的源码与浏览器实际脚本逐字一致。求解器局部测试另为 6/6，两组均不计入当时 shared 641 项或当前 658 项，不能作为生产 Coordinator 完整防护证明。文件：`t301-browser-replay-source.js`、`t301-browser-replay-guards.test.mjs`、`t301-browser-replay-guards.json`，位于同一核验目录。
- 独立 5–6 关片段：由旧 1–4 关记录重建第 5 关受控起点，真实 Coordinator 回放第 5/6 关 68/79 条命令，全部接受，分别 462/434 分清台；第 6 关铜钱 60，组合为杠 2、碰 8、吃 6、补杠 1，一次备用救场符合预测。第 6 关事件、playing 和领奖页刷新均保持对应状态，真实选择 `peng_score_plus_10` 并确认进入第 7 关；临时 modifier 清除、undo 恢复 1、`shieldsUsed: 2` 不重置。第 7 关六组有界搜索未找到路径，不等于不可解，未改现场。此片段不与旧记录拼成不间断 1–6 关。证据：`t301-level5plus-run.json`。
- 奖励接事件修复：真实 Controller 流程复现第 9→10、13→14 关报错 `Reward choice requires at least one reward candidate.`；允许 `rewardChoice → eventChoice`，并在 `showEventOverlay()` 从领奖态显式推进。两项红测为 50/52，补齐保留 runtime 的真实领奖 fixture 后 `t301-reward-event-green-v2.json` 为 52/52；中间 `t301-reward-event-green.json` 仍是失败记录，不作通过证据。最新完整全套已包含这两项。
- 独立受控领奖复测：未清台第 9/13 关，也未通关第 7/8 关；保留对应关真实 runtime 构造领奖态，真实触摸选择、确认奖励后分别进入第 10/14 关事件，再选事件进入 playing。两次事件刷新只有已领取旧字段 `pendingRewardLevelIndex: 10/14 → null` 不同；候选、Coordinator、奖励、profile 与消费一致，不称完整对象相等。奖励各领一次，`shieldsUsed: 2` 保持。证据：`t301-reward-event-browser.json`；已查看第 10/14 事件与第 14 关开局截图。
- 受控第 20 关刷新：直接 `startLevel(20)`，真实 runtime 初始 138 张，两个有界搜索均未找到清台路径，最优剩 13 张；未将搜索候选派发到浏览器。真实触摸游客与大厅续局后，runtime、奖励、profile 和 Coordinator 与刷新前深相等，错误为空；没有第 20 关浏览器清台或最终结算证据。日志：`t301-final20-browser.json`。
- 前轮第 20 关原档恢复：原四个 `hulebu-` 键集合和值在 UTC 2026-11-10 02:28:21.466 逐字恢复，钩子移除、输入与焦点模拟关闭；1492×665、maxTouchPoints 0、`HulebuGameScene/title`。已实际查看 `t301-final20-original-save-restored-loaded.png`，记录在 `t301-final20-browser.json.restoration`，仅代表当时恢复，不替代上述最新记录。
- 前轮受控领奖原档保护：对应两份日志均追加当时 `restoration`；原四键集合和字符串值在恢复后、刷新后及标题加载后逐字一致。已移除新文档错误捕获钩子，恢复 1492×665、`maxTouchPoints: 0`、`HulebuGameScene/title`，触摸/鼠标转触摸/焦点模拟关闭；实际查看 `t301-reward-event-original-save-restored-loaded.png`。启动暂停截图 `t301-reward-event-original-save-restored.png` 不作就绪证据。
- 前轮连续 1–4 关原档保护：当时原四个 `hulebu-` 键集合和字符串值完全恢复，无新增测试键；记录已追加至连续日志 `restoration`。恢复为 1492×665、`HulebuGameScene/title`，触摸、鼠标转触摸、焦点模拟均关闭。已实际查看完整标题画面：`tmp/hulebu-release-audit-20261109/t301-continuous-original-save-restored-loaded.png`；当时 `...restored-ready.png` 是后台暂停启动画面，不作就绪证据。前序 `t301-user-save-restored-ready.png` 仅保留为前序恢复记录。
- 已校准六项陈旧测试夹具：失败弹层 DOM、图片 src 牌面采集、模式事件键、吃流/事件前置、Boss 列表定位、DOM 子节点清空及 `view=tuner`。保留 Boss 目标、通关奖励 180、重复奖励 0、真实丢弃 3 张、状态与听牌高亮断言，不注入假生产函数或跳过用例。专项 `t301-config-fixtures-red-20261110-05.json` 为 21/27，修后 `t301-config-fixtures-after-20261110-05.json` 为 26/27；最新完整全套为 657/658，剩余“朋友试玩 Demo 编排为前 4 关教学和 20 关完整主线”在 `getFinalBossPack` 调用未定义的 `getCurrentFeaturedCombos` 时失败，另有同源定时器未捕获异常。两份旧 Web HTML 的 6146、6162 行真实异常未修、未豁免；被异常阻断的后续断言不计作通过。
- 正式包：唯一可用基线 `65277a73db3f-20261109T145901Z` 为 473.5 MiB，build、verify-build 和 5 项 HTTP smoke 通过，但不含本轮修复。新包被 dirty 源码门禁拒绝；未绕过、未提交、未推送。
- 后续验收：处理唯一 Web 失败及同源未捕获异常的范围与结论；补齐连续主线与最终包回归，不把独立片段或受控 9/13 关领奖测试写成连续通关；账号、每日/高阶终点、无尽收益公式及微信交付边界沿用既有待确认项，不重复追问或擅自实现。原档已恢复，后续测试仍须另行备份并恢复。
- 证据入口：`docs/plans/2026-11-09-hulebu-release-audit.html`；原始截图与测试材料位于 `tmp/hulebu-release-audit-20261109/`。T301 保持进行中，不建立整体完成记录。
