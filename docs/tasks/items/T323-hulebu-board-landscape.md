# T323：牌局页横屏适配（横版台面画）
任务编号：T323｜负责人：Lee｜日期：2026-12-31｜优先级：P2｜状态：完成
依赖：T321（遗留：桌面横屏牌局页居中竖栏 + 沙色 letterbox）
目标：
1. 生成横版台面画 bg-board-wide（俯视绿松石台面横向延展，中部干净、两侧装饰）。
2. 牌局页宽屏时全幅铺横版画，前景 390x844 构图保持居中不变。
允许修改文件：source-assets/seaside-20261216、对应 Cocos resources、生成管线脚本、HulebuSeasideUiCatalog.ts、GameSceneController.ts 台面绘制代码、任务与模块文档。
禁止修改文件：牌面 tiles-v3、规则数值、存档结构、音频。
验收标准：1280x720 CDP 截图全幅无沙色边；390x844 竖屏回归一致；tsc 与 shared 全绿。
