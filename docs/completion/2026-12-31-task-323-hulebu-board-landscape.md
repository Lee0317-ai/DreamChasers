# T323 完成记录：牌局页横屏背景适配

- 任务编号：T323
- 负责人：Lee
- 完成日期：2026-12-31

## 修改文件

- apps/game/mahjong-roguelike/source-assets/seaside-20261216/bg-board-wide.png（新素材）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/seaside-20261216/（bg-board-wide.png + .meta + manifest 重建，64 项）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/assets/HulebuSeasideUiCatalog.ts（backgrounds.boardWide）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts/GameSceneController.ts（drawGreenTableFelt 横屏分支）
- apps/game/mahjong-roguelike/scripts/generate-hulebu-seaside-ui-assets.cjs（OPAQUE_FILES 名单）
- packages/shared/src/hulebu-seaside-ui.test.ts（契约断言）
- docs/tasks/items/T323-hulebu-board-landscape.md

## 实现内容

1. 新生成 1536x1024 横版台面素材（木框 + 绿松石台面 + 两侧沙滩装饰），一次生成成功，走既有 pptoken + forge 管线入资源目录。
2. drawGreenTableFelt 新增横屏判定：画幅宽 > 高 x 1.2 时改用 boardWide 按 cover 铺满（coverScale = max(bdW/rect.w, bdH/rect.h)），竖屏保持原 contain 逻辑不变。

## 验证命令与结果

- npx tsc --noEmit → 通过
- npm exec -w packages/shared vitest -- run → 687/687 通过（含 seaside 契约 5/5）
- CDP 1280x720 实机截图：牌局页横版台面全铺无沙色边，HUD/牌山/槽位/工具栏布局正常，errors 为空

## 关键决策

- 横屏专用一张新素材 + cover 铺满，而不是拉伸竖版台面：竖版图 cover 到 16:9 会裁掉上下台面主体，视觉崩坏。
- 判定阈值 1.2 而不是严格横竖分界：给接近方形的窗口留缓冲，避免临界抖动切换素材。

## 风险点

- 横屏下牌山/槽位布局仍是竖屏比例居中，两侧台面留白较大但无适配错误；若后续要做横屏专属布局，需动 HulebuPortraitLayout，超本任务范围。
