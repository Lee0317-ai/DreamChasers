# T320：地图页与局内操作页接入 agent-sprite-forge 新管线重做
任务编号：T320｜负责人：Lee｜日期：2026-12-31｜优先级：P1｜状态：完成
依赖：T319（航线地图页）、T314（局内牌局海风化）、agent-sprite-forge 新版技能安装（2026-12-31）
目标：Lee 要求用新装的 agent-sprite-forge 管线（route_media 生成 + generate2dsprite process 抠底/QC）重做地图页与局内牌局操作页 UI 素材，保持薄荷海风风格（绿松石海 + 珊瑚红 + 香蕉黄，粗描边矢量卡通，Q 版），与既有 bg-login/bg-lobby 同族。
范围：
- 地图页：bg-map（不透明）、map-node-current/cleared/locked（透明）、icon-lock（透明）
- 局内页：bg-board（不透明）、tray-hand、drop-zone、meld-pool、hud-remaining、hud-level、hud-score、counter-panel、plaque-title、btn-round、btn-disabled、frame-tutorial、toast-capsule（透明）
允许修改文件：source-assets/seaside-20261216 与对应 Cocos resources、生成管线脚本、HulebuSeasideUiCatalog.ts（仅在键值路径变化时）、packages/shared/src 相关契约测试、任务与模块文档。
禁止修改文件：牌面 tiles-v3、规则数值、存档结构、音频、GameSceneController.ts 布局逻辑（除非素材比例变化必须适配）。
验收标准：每张素材经 generate2dsprite process/sheet_qc 出 QC 报告；Catalog 全部 sprite 路径有新 png+meta；shared 测试与 tsc 全绿；390x844 与 1280x720 双视口 CDP 真实点击截图验收地图页与牌局页。
