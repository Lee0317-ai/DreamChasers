# T322：LabelOutline deprecated 迁移
任务编号：T322｜负责人：Lee｜日期：2026-12-31｜优先级：P2｜状态：完成
依赖：T321（完成记录的风险点）
目标：
1. 找出预览控制台 LabelOutline 相关 deprecated 警告的全部来源。
2. 迁移到 Creator 3.8 推荐 API，消除警告。
允许修改文件：apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/scripts 下相关脚本、任务与模块文档。
禁止修改文件：规则数值、存档结构、音频、牌面素材。
验收标准：tsc 通过；预览控制台零 deprecated 警告；shared 测试全绿；页面截图回归一致。
