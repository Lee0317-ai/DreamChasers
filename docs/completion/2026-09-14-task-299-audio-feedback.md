# T299 完成记录：胡了卜音效与动画

- 任务编号：T299
- 负责人：Lee
- 日期：2026-09-14
- 状态：实现与预览验证完成，正式包待验收。

## 修改文件

- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/audio/：纯音频服务、Cocos 驱动与元数据。
- 同工程 assets/scripts/GameSceneController.ts：事件接线、奖励确认、双路手势解锁、生命周期、独立反馈层、淡出与震动。
- 同工程 assets/resources/audio/m2/：13 个 WAV、manifest、LICENSE 和元数据，以及上级音频目录元数据。
- apps/game/mahjong-roguelike/scripts/generate-hulebu-m2-audio.cjs：确定性生成器。
- packages/shared/src/hulebu-cocos-m2-audio.test.ts、hulebu-cocos-audio-driver.test.ts、hulebu-cocos-feedback-integration.test.ts：音频边界和真实 Controller 方法回归。
- T299/T297/T296 任务及领取分片、模块进展与交接、任务摘要、本完成记录。

## 实现内容

- 不同成功动作分配不同音色，音乐低音量循环并淡入；失败音色隔离、同 key 50ms 节流、最多 8 个短音效并发，待加载预留超过 1 秒可回收。
- 首次手势前保持静音；Cocos 输入与 DOM 画布捕获双路解锁；隐藏、玩法暂停和静音互不覆盖；切页取消旧音效，重复恢复不会重启音乐。
- 胡、杠、补杠使用不同强度反馈，仅移动视觉镜头，不阻塞规则和输入；结算/刷新后再播放音效与顶层动画，支持缓动、淡出、连续替换及中断归位。
- 复核发现的切页迟到音效和永久加载占用容量问题，均新增失败测试后修复。
- 独立复核已再次确认两项 P2 修复有效，未发现取消时序的新回归。

## 验证命令与结果

- npm exec -w packages/shared vitest -- run hulebu-cocos-audio-driver hulebu-cocos-m2-audio hulebu-cocos-feedback-integration hulebu-cocos-combo-feedback hulebu-lovart-ui mahjong-cocos-project hulebu-cocos-domain mahjong-cocos-scene：8 个文件，204/204 通过。
- ./node_modules/.bin/tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json：通过。
- node apps/game/mahjong-roguelike/scripts/generate-hulebu-m2-audio.cjs：前后 13 份 WAV 的 SHA-256 全部一致；RIFF、采样率、时长、非静音、无削波及元数据检查通过。
- Creator 3.8.8 实际导入全部音频，失败列表为空；生成器 audio-clip 元数据改为 Creator 实际使用的 1.0.0，重新启动后无音频导入版本警告。
- 内置浏览器：首次点击前 unlocked=false，点击后 true；真实选牌产生 tile STARTED，音乐 playing=true。
- 390×844 游戏画布：胡牌中间帧缩放大于 1、镜头发生位移；结束后 active=false、scale=1、镜头回到 (0,0,1000)。杠牌退出阶段 opacity 衰减，隐藏立即停止反馈并暂停音乐，显示后音乐恢复；浏览器 error 日志为空。
- 组合和通关同批事件使用诊断注入，反馈处于结算上方并触发 hu/clear 音源；这不是一轮真实完整通关验收。
- npm run game:hulebu:verify-build：未通过，原因为 formal build inputs are dirty；未绕过门禁或自动提交其他任务内容。
- npm run docs:sync、git diff --check：通过。

## 遗留问题

- 音频为临时原创合成素材，并非最终真人配音或商业混音；实体手机扬声器、微信环境和正式发布包尚需验收。
- 当前仅有 Inspector 音量与减震参数，无新增玩家设置面板；T297 音色变体和 BGM 切换交叉淡化尚未实现。
- 本轮不重做已有 Lovart 页面、布局或图片；预览证明本轮反馈链路可运行，不代表整套 UI 已完成。
