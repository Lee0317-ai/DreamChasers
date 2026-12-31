# T324 完成记录：奖励页真实流程端到端验收

- 任务编号：T324
- 负责人：Lee
- 完成日期：2026-12-31

## 修改文件

- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts（__HULEBU_DEBUG__ 增加 executeCombo 透传）
- docs/tasks/items/T324-hulebu-reward-realflow-acceptance.md

## 实现内容

CDP 无头浏览器真实连打验收脚本（/tmp/t324-realflow.cjs）：登录 → 大厅 → 地图 → 连打 1-1/1-2/1-3 → 奖励页截图 → 选第 2 张卡 → 确认 → 进入第 4 关。求解器策略：组合按钮（胡>补杠>杠>碰>吃）→ 槽位补全（杠 3/碰 2/吃顺两件）→ 板上现成组合 → 存量最多单点 → 兜底任点 → 弃牌仅在空位 < 2 且有次数时用。期间给 __HULEBU_DEBUG__ 补挂 executeCombo(candidateKey)（公开方法本就存在，仅透传一行），绕开 Combo 按钮 hitTest 扫描在 headless 下不可靠的问题。

## 验证命令与结果

- 实机连打：clear level 1/2/3 → phase=reward 截图（三卡：满槽护符/回手/开杠见喜，美术与文字均正常渲染）→ 点 RewardChoice_1 → 确认 → 进入第 4 关牌局页，全程 errors: []、warnings(0)
- npx tsc --noEmit → 通过；npm exec -w packages/shared vitest -- run → 687/687 通过

## 关键决策

- 验收走真实连打而不是 previewOverlay 摆拍：rewardCandidateIds 关卡中途为空属预期，摆拍拍不到真卡片；真实流程同时覆盖了通关→奖励→确认的相位切换。
- 求解器补全优先于板上现成组合：只挑板上现成组会在「补全件在槽里」局面死锁（实测卡死 70+ 步）。

## 风险点

- 验收脚本依赖 __HULEBU_DEBUG__ 钩子，仅 debug 构建可用，不影响正式包；求解器启发式针对教学关难度调参，后续高难关卡不保证必过（教学关设计上必可解）。
