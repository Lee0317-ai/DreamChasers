# T297：胡了卜 Cocos 音频基础链路

- 任务：胡了卜 Cocos 音频基础链路
- 领取人：Lee
- 领取时间：2026-09-08
- 状态：已交接
- 2026-09-14：基础链路和事件接线由 T299 承接并释放文件占用；原始变体和切换淡化需求留待后续任务。
- 允许修改文件：`apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/audio/**`、`apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/audio/m2/**`、`apps/game/mahjong-roguelike/scripts/generate-hulebu-m2-audio.cjs`、`packages/shared/src/hulebu-cocos-m2-audio.test.ts`、T297 任务/领取/进展/完成文档和 docs:sync 自动摘要。
- 禁止修改文件：T296 正在使用的 `GameSceneController.ts`、`HulebuComboFeedback*`、玩法规则、计分、关卡、存档、局外 UI、Web Demo、横屏逻辑和其他任务资源。
- 验证命令：音频专项 Vitest；生成器双次 SHA-256；`mahjong-cocos-project`；Cocos TypeScript；`npm run docs:sync`；`git diff --check`。
- 备注：只交付音频基础链路和独立事件路由；待 T296 释放 Controller 后再接入实际领域事件调用点。
