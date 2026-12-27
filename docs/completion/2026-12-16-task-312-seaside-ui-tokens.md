# T312：胡了卜薄荷海风设计令牌与组件包

- 任务编号：T312。负责人：Lee。日期：2026-12-16。
- 授权：Lee 在 docs/modules/mahjong-roguelike/ui-refresh-20261216/directions.html 三方向中选定方向 2「薄荷海风」。
- 修改文件：
  - source-assets/seaside-20261216/（30 张 AI 原始图，PPTOKEN gpt-image-2.6 直连生成）
  - scripts/generate-hulebu-seaside-ui-assets.cjs（新增，沿用 qcartoon 管线）
  - cocos 资源 ui/hulebu/seaside-20261216/（30 张规范图 + meta + manifest）
  - assets/scripts/assets/HulebuSeasideUiCatalog.ts（新增，键结构与 qcartoon 对齐并扩充 close/back/mascot/toast/bg-login/panel-large）
  - packages/shared/src/hulebu-seaside-ui.test.ts（新增，3 条契约）
  - docs/modules/mahjong-roguelike/ui-refresh-20261216/tokens.md（色板/描边/圆角/阴影/文字令牌）
  - 任务与领取分片、NEXT_ID、CHANGE_INTAKE
- 实现内容：30 个组件（2 场景背景不透明、8 按钮、卡片、大面板、底导航、入口条、徽章、10 图标、3 入口卡、吉祥物、toast），全部无字；横条组件裁切后宽比正常（底导航 1991×444、入口条约 1000×420、徽章 895×375）。
- 验证命令：生成器双跑 + shasum 对比；vitest hulebu-seaside-ui；mahjong-cocos-project；tsc；docs:sync；git diff --check。
- 验证结果：双跑产物一致（DOUBLE-RUN-IDENTICAL）；hulebu-seaside-ui 3/3；最终 5 套件 78/78；tsc exit 0；diff 检查通过。
- 遗留问题：无。生成器与提示词清单留档 tmp/seaside-gen-20261216/（prompts.txt、run.sh、check-visual-shell.cjs）。
