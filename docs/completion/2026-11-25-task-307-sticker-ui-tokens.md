# T307：胡了卜 C 版贴纸风设计令牌与组件包（阶段交付）

- 任务编号：T307。负责人：Lee。日期：2026-11-25。
- 修改文件：新增 apps/game/mahjong-roguelike/source-assets/sticker-20261125/**（23 张 AI 原始图归档）、apps/game/mahjong-roguelike/scripts/generate-hulebu-sticker-ui-assets.cjs、cocos 工程 assets/resources/ui/hulebu/sticker-20261125/**（23 组件 + meta + manifest.json + source 归档）、assets/scripts/assets/HulebuStickerUiCatalog.ts、packages/shared/src/hulebu-sticker-ui.test.ts；docs 侧 T307-T311 任务分片、T307 领取分片、NEXT_ID、CLAIMS、CHANGE_INTAKE。
- 实现内容：按已定稿 C 版潮流贴纸方向产出首批无字组件包。生成器沿用 T298 管线（sharp 裁边 + 稳定 UUID sprite-frame meta），两点差异：去掉了会吃掉白色贴纸边的棋盘格假透明检测；桌面绒面 flatten 为 colorType=2 真不透明，其余组件 colorType=6 真透明。
- 验证命令与结果：
  - 生成器双次运行 aggregate sha256 一致：3dbdb02b…60527ec。
  - npm exec -w packages/shared vitest -- run hulebu-sticker-ui：5/5 通过（家族覆盖、23 个 sprite 全部解析到真实 PNG+meta、透明/不透明 colorType、source 归档、assets 树内无 node 工具脚本）。
  - npm exec -w packages/shared vitest -- run mahjong-cocos-project：53/53 通过（不回归）。
  - npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json：通过。
  - git diff --check：通过。
- 遗留问题：组件为 AI 生成稿，视觉细节（配色、萝卜形象）待 Lee 看图拍板后可替换重生成；组件包未做运行时接线（属 T308-T311）；未提交、未推送。
