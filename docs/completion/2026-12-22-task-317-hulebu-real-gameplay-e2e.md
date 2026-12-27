# T317 完成记录：真实对局端到端验收

- 任务编号：T317
- 负责人：Lee
- 完成日期：2026-12-22

## 修改文件

- tmp/seaside-gen-20261216/board/verify-e2e.cjs（新：蒙特卡洛自动对局驱动）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts（奖励卡文字位置修复）

## 实现内容

- 写了 CDP 自动对局驱动：读场景模型 → combo 优先 → 同 label 配对 → 吃牌顺子 → 三张全露才收新牌 → 深挖牌解封 → 弃牌/撤回/洗牌容错；卡死时蒙特卡洛重试（同分随机选牌 + startLevel 重开，最多 8 次）。
- 真实对局成绩：连续清 5 关（L3→L7），2 次真实奖励页（L3、L6），奖励选择后正常进入下一关，全程无报错无异常弹层。
- 真实结算页验证：奖杯 + 三星 + 入场动画在真实流程中正常播放。
- 修复 1 个真实 UI 问题：奖励卡详情文字（护符+1 等）被卡面下边框裁切，卡名/详情上移 5px/8px。
- 窄屏 320×568 复验：通关/失败/奖励/事件四弹层缩放正常无溢出。

## 验证命令与结果

- node tmp/seaside-gen-20261216/board/verify-e2e.cjs 390 844 e2e13 5 3 → SUMMARY {reward:2, cleared:5, failed:0}
- npm exec -w packages/shared vitest -- run → 686/686 通过
- npx tsc --noEmit → 通过；git diff --check → 通过

## 遗留问题

- 难度观察：L3（十字 42 牌、原生 0 道具）对纯贪心 bot 是一堵墙，需要道具流加持+多次重试才能过。新玩家在这里可能流失，建议数值侧关注 L3 通过率（bot 日志可复现）。
- 事件页未在真实对局中遇到（事件在其它层触发），其视觉已用 previewOverlay 验证。
- 失败页真实流程未触发（bot 全程未败），同样已用 previewOverlay 验证。
