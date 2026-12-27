# T315 完成记录：大厅按薄荷海风概念稿重排

- 任务编号：T315
- 负责人：Lee
- 完成日期：2026-12-17

## 修改文件

- apps/game/mahjong-roguelike/source-assets/seaside-20261216/（新增 mascot-hero、entry-card-challenge、entry-card-book、entry-card-cap 共 4 张）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/seaside-20261216/（生成产物，manifest 46 项）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuSeasideUiCatalog.ts（mascot.hero 与三张方卡键）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts（大厅头部与 drawLobbyModeChoices 整体重排，LabelOutline 引入）
- packages/shared/src/hulebu-seaside-ui.test.ts、mahjong-cocos-project.test.ts（断言更新）

## 实现内容

大厅从「小徽章 + 奶油长条」改为概念稿构图：珊瑚红大 Logo（引擎 Label + 白色 LabelOutline 描边，微倾斜，规避 AI 文字乱码）、萝卜抱牌堆主视觉（mascot-hero）、香蕉黄进度胶囊、300x66 通栏大 CTA、三张彩色方形入口卡（珊瑚奖杯=挑战模式、湖水蓝书本=成就图鉴、叶绿学位帽=新手教学）+ 卡下深可可标签。退出、铜钱、底部导航与全部点击行为保留。

## 验证命令与结果

- npm exec -w packages/shared vitest -- run → 686/686 通过
- npx tsc --noEmit -p apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/tsconfig.json → 通过
- git diff --check → 通过
- 截图验收：390×844 与 320×568 大厅构图贴近概念稿，标签无遮挡；首轮验收发现入口卡标签被底导航遮挡，已上移卡片并复验通过

## 遗留问题

- 1280×720 宽屏大厅未单独复验（T314 已验证 contain 机制，构图同源）。

## 2026-12-17 追加：底部导航选中态对齐概念稿

- 来源：Lee 指出底部 4 个导航钮仍与概念稿不符。
- 改动：选中项细下划线改为香蕉黄圆角块衬底（LobbyNavActiveBg，44x44 圆角 14 深可可描边），图标放大到 32（未选 28），选中标签珊瑚红、未选深可可 11px。
- 验证：mahjong-cocos-project + hulebu-seaside-ui 58/58、完整 shared 686/686、tsc、git diff --check 通过；390×844 截图确认选中块与图标/标签无遮挡。

## 2026-12-18 追加：入口卡文字入卡与导航条加高

- 来源：Lee 表示更偏好概念稿的样子——文字在卡片内部、卡片更大、按钮更宽。
- 改动：三张入口卡重新生成为「图标占上 2/3、底部 1/3 留空」构图，白色粗体标签用引擎叠进卡片底部（深可可 LabelOutline 3px）；卡片 96→108；CTA 300x66→330x70 字号 26；Logo 52→58；底导航条 64→72 高并微调图标/标签/选中块垂直位置。
- 验证：完整 shared 686/686、tsc、git diff --check 通过；390×844 截图 + 3 倍放大复核导航标签完整无裁切（标签底 821px、条底 830px，留 9px）。

## 2026-12-18 追加：底导航去容器化

- 来源：Lee 指出底部按钮仍与概念稿不匹配——概念稿没有奶油条，图标直接浮在沙滩上。
- 改动：移除 LobbyBottomNav 奶油胶囊（panels.bottomNav 键保留在 Catalog 备用），四个导航图标直接落在背景上；标签加奶油色 LabelOutline 2px 保证在木栈道与装饰牌上可读。
- 验证：完整 shared 686/686、tsc、git diff --check 通过；390×844 截图确认四图标浮沙可读、选中黄块与标签无遮挡。

## 2026-12-18 追加：产品级细节打磨

- 来源：Lee 要求以产品级审美继续提升大厅质感。
- 改动：Logo 拆为逐字组合（胡/了/卜 独立倾角 -7/4/-3、错位排布、深可可投影、白描边 7px），卜字右上加新生成的红白泳圈挂饰（swim-ring.png，资源包 47 项）；移除孤儿进度胶囊，进度并入副标题；吉祥物下加沙滩色软影；导航图标 32/36、标签 12px；入口卡标签 15px。
- 验证：完整 shared 686/686、tsc、git diff --check 通过；390×844 截图复核通过。

## 2026-12-22 追加：底导航与入口卡统一为彩色方卡家族

- 来源：Lee 要求底部四个按钮与上方三张入口卡做统一。
- 改动：新生成 nav-home/nav-mahjong/nav-book/nav-sprout 四张彩色方卡（香蕉黄房子、湖水蓝麻将、珊瑚红书本、叶绿芽苗，资源包 51 项）；Catalog 新增 nav 组；底导航改为 drawMetaFlowButton 方卡，选中项 68px 上抬、未选 60px，标签 11px 奶油描边；移除旧的 LobbyNavArt/透明填充方案。
- 验证：完整 shared 686/686、tsc、git diff --check 通过；390×844 与 320×568 截图确认两方卡家族风格统一、标签无裁切。

## 2026-12-22 追加：成长导航卡黑底修复

- 来源：Lee 指出成长卡黑底不和谐。
- 原因：首张 nav-sprout 源图透明通道生成失败，模型返回了不透明黑底。
- 改动：重新生成 nav-sprout（透明通道校验 31% 透明像素），重跑资源管线。
- 验证：390×844 截图放大底导航确认四卡风格统一、无黑底。
