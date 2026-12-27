# T308 领取：胡了卜 C 版登录与大厅换皮

- 任务编号：T308
- 领取人：Lee
- 领取时间：2026-11-25
- 状态：进行中
- 允许修改文件：登录/大厅背景资源（source-assets 与 sticker-20261125/backgrounds）、HulebuStickerUiCatalog.ts、GameSceneController.ts 中局外背景接线、契约与场景测试、任务与模块文档。
- 禁止修改文件：规则、存档、音频、局内与弹窗页面、发布包；不提交、不推送。
- 冲突与授权：GameSceneController.ts 同时被 T301（进行中，Lee）占用。Lee 已于 2026-11-25 明确「这块内容都是我在做，直接改就可以」。本次仅改 resolveMetaFlowBackgroundSprite 的 title/lobby 分支背景键（3 行）并新增一行 import，不触碰 T301 的规则/存档/输入坐标逻辑。
- 验证命令：贴纸契约测试、mahjong-cocos-project、Cocos tsc、docs:sync、git diff --check；视觉验收见完成记录。
