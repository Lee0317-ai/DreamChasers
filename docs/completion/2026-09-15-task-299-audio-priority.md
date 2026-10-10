# T299 音效优先级修复记录

- 日期：2026-09-15
- 负责人：Lee
- 状态：代码与新版浏览器预览验证完成，实体手机及正式包待验收。
- 修改文件：Cocos assets/scripts/audio/HulebuAudioService.ts、packages/shared/src/hulebu-cocos-m2-audio.test.ts、T299 任务及领取分片、状态与进展记录。
- 实现：胡、杠、补杠在八路音效满载时替换普通音效；保持八路上限，已替换的待加载音效不能补播。原有 Controller 音效及动画接线保持不变。
- 验证：`npm run test -w packages/shared -- hulebu-cocos-audio-driver hulebu-cocos-m2-audio hulebu-cocos-feedback-integration hulebu-cocos-combo-feedback hulebu-lovart-ui mahjong-cocos-project hulebu-cocos-domain mahjong-cocos-scene`，八文件 209/209 通过；新增四项回归先失败后通过。
- 类型检查：`npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json`，退出码 0。
- 现有预览诊断：胡牌中间帧 scale=1.158、镜头发生偏移，结束 active=false、scale=1、镜头回到 (0,0,1000)；杠牌淡出 opacity 低于 255，隐藏后立即归位。首次诊断使用错误的组件查询导致调试异常，刷新后改用实际组件查询验证成功；不是游戏行为异常。
- 遗留：7456 当前仍返回旧编译音频服务，新增修复尚未进入预览；Creator 需重新导入编译。真实完整通关、手机听感、微信及正式包未验收。音频仍为现有临时合成素材。
- 没有提交或推送，保留其他会话资源和未提交修改。

## 本轮实际运行复验

- Creator 已运行正确工程，7456 预览确认加载含优先级替换逻辑的新脚本；13 份音频全部加载，无失败资源。
- 第 3 关合法选取四张八条，经 Controller/Coordinator 执行杠，组合计数 1、得分 50、gang 声源 playing=true，动画中间帧 scale=1.079，镜头偏移；结束后 active=false、scale=1、镜头 (0,0,1000)。
- 第 4 关合法收集两组刻子和一对，经真实规则执行胡，计数 1、得分 120、hu 声源 playing=true，动画 scale=1.167，镜头偏移。不是伪造 combo.executed 事件。
- 390x844 重载后检查牌局画面，直接点击牌面入槽，再直接点击杠与胡按钮，两者均成功并有对应播放声源及动画截图。部分准备选牌使用已有调试接口调用真实 Controller。
- 满八路时启动胡：替换 tile，保留其余七路和 hu，全部具备音频 voice，总通道数仍为 8。隐藏后 effects=0、music.playing=false、动画关闭、镜头归位。
- 测试期间仅在临时页面关闭 persistActiveRun，未更改本地存档；结束重载清除覆盖、暂停与诊断状态，恢复默认视口。日志无 error。
- 仍未做真实完整通关、实体手机扬声器听感或微信正式包验收；桌面预览横向拉伸为已有 UI 问题，本轮未修改布局。
