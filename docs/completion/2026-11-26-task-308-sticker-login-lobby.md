# T308：胡了卜 C 版登录与大厅换皮（登录页阶段交付）

- 任务编号：T308。负责人：Lee。日期：2026-11-26。
- 授权：Lee 确认「这块内容都是我在做，直接改就可以」，覆盖 Controller 接线。
- 修改文件：
  - source-assets/sticker-20261125/backgrounds/{login,lobby}.png（两张 C 版萝卜小镇背景，已过管线进 sticker-20261125）
  - GameSceneController.ts：resolveMetaFlowBackgroundSprite 的 title/lobby 分支指向贴纸背景；showTitleOverlay 移除旧飘牌三张、旧小萝卜、Lovart 描金登录按钮与微信图标，改接贴纸果冻主/次按钮；清理死代码 drawMetaFlowTile；登录提示文字颜色与位置微调。
  - HulebuStickerUiCatalog.ts 增加 backgrounds 分组。
  - packages/shared/src/hulebu-lovart-ui.test.ts：登录/大厅背景守护从 Lovart titleLobby 切到 sticker lobby（其余 phase 仍守护 V3 键）。
  - packages/shared/src/hulebu-sticker-ui.test.ts：新增 T308 接线断言。
- 验证：hulebu-sticker-ui 6/6、mahjong-cocos-project 53/53、lovart+sticker+project 71/71、Cocos tsc、git diff --check 全过。
- 视觉验收：Creator 7456 预览 + CDP headless 真实截图（390×844）。登录页已成立，见 tmp/ui-directions-20261125/t308-real-login-v3.png。
- 关键发现（范围）：大厅→模式/地图/成长/图鉴等局外页仍是旧 Lovart 国风。建议局外主链路 6 页一次换到位。
- 遗留：登录页提示文字位置微调待 Creator 预览刷新后生效；大厅及局外主链路未换皮；未提交、未推送。
