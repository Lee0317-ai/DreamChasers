# T316 完成记录：局内弹层与教学反馈海风化

- 任务编号：T316
- 负责人：Lee
- 完成日期：2026-12-22

## 修改文件

- apps/game/mahjong-roguelike/source-assets/seaside-20261216/mascot-failed.png（新：沮丧萝卜）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/seaside-20261216/（生成产物，52 项）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuSeasideUiCatalog.ts（mascot.failed 键）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/HulebuMascotGuide.ts（吉祥物与气泡换海风）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts（六个弹层换皮 + 调试预览入口）
- packages/shared/src/ 三个测试文件（断言同步与沙盒常量补齐）
- tmp/seaside-gen-20261216/board/verify-overlays.cjs（弹层验收驱动）

## 实现内容

- 通关结算：深绿金边面板换奶油面板，旧印章换海风奖杯，标题接香蕉黄横幅，数据卡接奶油卡，信息条接湖水蓝胶囊，主按钮换香蕉黄（深可可字）。
- 失败结算：同族换皮 + 新增奶油面板（348x480），印章位用新生成的沮丧萝卜 mascot-failed。
- 周目通关结算：同一套海风族换皮。
- 奖励三选一与关前事件：标题横幅与确认钮换海风；奖励卡沿用 T314 局内 Formal（已指向海风）。
- 吉祥物提示：五状态全部换海风（failed 用沮丧萝卜，其余用主形象），气泡接湖水蓝胶囊、文字改奶油色。
- 结算/失败页背景：弃用旧 V3 樱花结果背景，统一 bg-lobby；修复 ClearPanel setSiblingIndex(2) 被夹在两层背景之间不可见的问题。
- 调试 API 新增 previewOverlay(clear/failure/reward/event)，供截图验收。

## 验证命令与结果

- npm exec -w packages/shared vitest -- run → 686/686 通过
- npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json → 通过
- git diff --check → 通过
- 390×844 截图逐弹层验收：通关/失败/奖励/事件四页均无黑底无溢出，文字可读，按钮可点；吉祥物提示胶囊正常。

## 遗留问题

 - 奖励页三个选项卡在真实对局中出现（预览无运行时候选），样式沿用 T314 海风卡片，未再单独截图。
 - 320×568 窄屏弹层未单独复验（布局走同一 scaleLayoutValue 缩放）。

## 2026-12-22 追加：结算页产品级重设计

- 来源：Lee 指出换皮后仍然太丑，要求用设计技能与产品审美重做。
- 诊断：元素机械垂直堆叠、面板大面积留白、奖杯小且无胜利仪式感、吉祥物气泡盖标题、失败页双萝卜重复。
- 改动：
  - 通关：奖杯放大 118 作主角、三颗星星环绕（复用 icons.star）、标题横幅骑跨面板顶、面板高缩到 520 贴合内容、数据卡字段字号加大、去掉与信息胶囊重复的吉祥物气泡。
  - 失败：单萝卜主角 118、面板贴合内容、鼓励语并入建议卡、不再弹气泡（消灭双萝卜）。
  - 周目结算：同族加星星庆祝。
  - 入场动画：横幅 drop-in、奖杯与星星依次 backOut pop（popInNode/dropInNode）。
  - 可读性：浮在海景上的深色文字统一奶油描边（applyCreamOutline 辅助）。
  - 主按钮统一 220x62、字号 18（drawMetaFlowButton 加 fontSize 参数）。
- 验证：完整 shared 686/686、tsc、git diff --check 通过；390×844 四弹层截图复核（星星曾被奖杯盖住，已调绘制顺序与位置后复验）。
