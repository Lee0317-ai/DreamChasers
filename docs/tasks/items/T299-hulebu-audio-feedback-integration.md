# T299：胡了卜音效落地与组合动画修复

- 任务编号：T299
- 负责人：Lee
- 日期：2026-09-14
- 状态：待验收（2026-09-15 新版预览和手机视口交互已验证，实体设备及正式包待验收）
- 目标：延续 T296/T297，将成功事件接到可播放音频并修复结算遮挡、动画消失和切页归位。
- 允许修改文件：Cocos assets/scripts/audio/**、assets/resources/audio/**、GameSceneController.ts、runtime/HulebuComboFeedback.ts；游戏 scripts/generate-hulebu-m2-audio.cjs；packages/shared/src/hulebu-cocos-*audio*.test.ts、hulebu-cocos-combo-feedback.test.ts、hulebu-cocos-feedback-integration.test.ts；本任务及 T296/T297 关联记录、模块文档和自动摘要。
- 禁止修改文件：玩法判定、计分、关卡、游戏存档协议、Lovart 图片、Web Demo、其他模块。
- 验证命令：音频与反馈 Vitest、mahjong-cocos-project、Cocos tsc、生成器双次 hash、Creator 预览（可用时）、npm run docs:sync、git diff --check。
- 步骤：先以测试复现缺少音频和结算遮挡；实现解锁/总线/暂停/节流与异步失效保护；接成功事件和动画；验证并记录实机缺口。

## 交付结果

### 2026-09-15 续接

- 后续复验已确认新版脚本生效：第三关真实杠、第四关真实胡及手机尺寸直接点按钮均通过；满八路时胡替换 tile，无游戏 error。详见当天 T299 音效优先级完成记录。以下旧编译阻塞记录已解除。

- 确认当前 Controller 保留成功事件音效及胡杠动画接线，13 份本地音频可加载，首次点击后音乐启动。
- 修复八路通道占满时胡、杠、补杠被普通音效挤掉的问题；重要组合只替换普通音效，不突破并发上限，取消待加载声音不会迟到播放。
- 新增四项失败回归后修复，八文件 209/209 通过，Cocos TypeScript 通过。
- 现有预览诊断验证胡牌缩放和震动、动画结束归位、杠牌淡出以及后台中断清理；诊断未写入存档，不代表真实完整通关。
- 当前 7456 返回旧编译脚本，新优先级未进入该预览。Creator 打开工程尝试未成功，仍需重新编译与手机听感验收。本轮没有重新设计 UI，也未提交或推送工作区。

- 新增纯音频服务、Cocos 驱动、12 个短音效及 1 条临时循环音乐；WAV、manifest、许可证和元数据齐全。
- 成功选牌、吃碰杠补杠胡、洗牌撤回弃牌、通关失败接领域事件；奖励与事件的旧确认路径单独补接音效。
- Cocos 输入与网页原生捕获双路解锁；隐藏、游戏暂停、静音分离。切页取消旧音效，待加载预留超时释放，销毁请求失效，重复恢复不重启音乐。
- 胡杠反馈改为 Canvas 独立顶层，刷新结算后再播放音效和动画；缓动弹出、透明度淡出，切页/后台/销毁停止 Tween 并归位。
- Inspector 可调 musicVolume、sfxVolume、reduceScreenShake；没有新增玩家设置面板或存档字段，未改规则及 Lovart 图片。
- Creator 预览完成 13 份资源加载、首次点击解锁、真实选牌音效、胡杠中间帧/淡出/归位及后台音乐恢复；诊断注入组合和通关同批事件，确认反馈位于结算上方。诊断测试不等于一轮真实完整通关。
- 正式包 verify-build 仍被未提交构建输入门禁阻止，未绕过、提交或发布其他任务修改。
- 临时合成音色不代表最终配音；实体手机听感、微信环境和正式包待验收。T297 音色变体与 BGM 切换淡化尚未实现。
- 完整命令及验证结果见 docs/completion/2026-09-14-task-299-audio-feedback.md。
