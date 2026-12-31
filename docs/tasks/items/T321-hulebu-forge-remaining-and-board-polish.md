# T321：剩余页面素材新管线重做 + 牌局页重点打磨
任务编号：T321｜负责人：Lee｜日期：2026-12-31｜优先级：P1｜状态：完成（2026-12-31）
依赖：T320（地图页与牌局页 18 张已重做）
目标：
1. 大厅/登录/奖励页/底导航/入口卡/图标/吉祥物等剩余素材（约 45 张）过 pptoken 生成 + forge process QC 管线，全套风格统一。
2. 牌局页重点打磨：分析现有布局痛点（HUD、托盘、散牌区、碰杠池、记牌器、工具钮的视觉层级与间距），做产品级优化。
允许修改文件：source-assets/seaside-20261216 与 seaside-forge-20261231、对应 Cocos resources、生成管线脚本、HulebuSeasideUiCatalog.ts、GameSceneController.ts 牌局布局代码、packages/shared/src 相关契约测试、任务与模块文档。
禁止修改文件：牌面 tiles-v3、规则数值、存档结构、音频。
验收标准：全部素材 QC pass；Catalog 路径有效；shared 测试与 tsc 全绿；390x844 与 1280x720 CDP 真实点击截图验收大厅/地图/牌局三页。
