# T296 完成记录：胡了卜胡牌与杠牌反馈动画

- 任务编号：T296
- 负责人：Lee
- 完成日期：2026-09-08

## 修改文件

- `apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts`
- `apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuComboFeedback.ts`
- `apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuComboFeedback.test.ts`
- `packages/shared/src/mahjong-cocos-project.test.ts`
- T296 任务、领取、进展、交接和完成文档

## 实现内容

- 成功 `hu` 播放强反馈；成功 `gang/bugang` 播放中强反馈。
- 反馈由 `combo.executed` 事件驱动，普通选牌、候选菜单和 `chi/peng` 不触发强反馈。
- 增加中文结果徽记、圆形聚焦图形、缩放弹出和衰减镜头震动。
- 重复触发、场景销毁和隐藏状态均会清理 Tween 并恢复基准位置和缩放。
- 未修改组合判定、计分、存档、牌山和 Web Demo。

## 验证命令

- `npx vitest run apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/runtime/HulebuComboFeedback.test.ts`
- `npm exec -w packages/shared vitest -- run mahjong-cocos-project`
- `npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json`
- `git diff --check`

## 验证结果

- 反馈 helper 单测：4/4 通过。
- Cocos TypeScript：通过。
- 共享 Cocos 测试：51/52 通过。剩余失败为既有布局测试读取 `bootstrap/HulebuPortraitLayout.ts` 旧正文，而该文件当前转出 `runtime/HulebuPortraitLayout.ts`；与 T296 无关。
- `git diff --check`：通过。

## 遗留问题

- 尚未在干净正式 Cocos 构建包中完成 390×844 视觉验收；当前工作区已有未提交 UI/脚本改动，正式构建脏快照门禁不能绕过。
