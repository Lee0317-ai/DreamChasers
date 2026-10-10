### 当前任务

- 任务编号：T296
- 任务名称：胡了卜胡牌与杠牌反馈动画
- 负责人：Lee
- 状态：已完成实现，待正式包验收
- 开始时间：2026-09-08
- 允许修改文件：apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts、apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuComboFeedback.ts、apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuComboFeedback.test.ts、packages/shared/src/mahjong-cocos-project.test.ts、T296 任务/进展/完成文档和同步摘要
- 禁止修改文件：关卡配置、组合判定、计分规则、存档协议、Web Demo、正式图片资源、其他模块
- 验证命令：共享 Cocos 测试；反馈 helper 单测；Cocos TypeScript；390×844 触发胡/杠反馈检查；npm run docs:sync；git diff --check
- 当前阻塞：无
- 完成内容：反馈参数、单测、成功组合事件接线、结果字样动画、镜头震动、重复触发归位和销毁清理均已完成。
- 遗留：尚未在干净正式 Cocos 包中做 390×844 真机/浏览器视觉验收；共享测试保留 1 项与本任务无关的旧布局断言失败。
