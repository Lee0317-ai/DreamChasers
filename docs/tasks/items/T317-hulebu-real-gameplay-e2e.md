# T317：真实对局端到端验收

- 任务编号：T317
- 负责人：Lee
- 日期：2026-12-22
- 优先级：P1
- 状态：已完成
- 依赖：T314（局内海风）、T315（大厅）、T316（弹层）
- 目标：用自动化驱动真实对局——从大厅进主线、实际选牌组 combo、清关进入奖励三选一（验证真实奖励卡）、确认奖励进入下一关、再次清观看结算动画衔接；另做 320×568 窄屏弹层复验。发现的真实对局问题顺手修复。
- 允许修改文件：
  - tmp/ 下验收驱动脚本
  - apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts（仅调试 API 与验收中发现的 UI 问题修复）
  - packages/shared/src/ 相关契约测试
  - 任务与模块文档
- 禁止修改文件：规则数值、存档结构、音频、牌面 tiles-v3、发布包；不提交、不推送。
- 验收标准：真实对局走到奖励页并截图（三张真实奖励卡海风样式、无报错）；奖励确认后进入下一关；窄屏四弹层无溢出；契约测试与完整 shared 全绿。
- 验证命令：
  - node tmp/seaside-gen-20261216/board/verify-e2e.cjs
  - npm exec -w packages/shared vitest -- run
  - npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json
