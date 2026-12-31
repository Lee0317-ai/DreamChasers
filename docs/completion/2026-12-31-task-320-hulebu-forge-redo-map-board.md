# T320 完成记录：地图页与牌局页接入 agent-sprite-forge 新管线重做

- 任务编号：T320
- 负责人：Lee
- 完成日期：2026-12-31

## 修改文件

- apps/game/mahjong-roguelike/source-assets/seaside-20261216/（18 张素材全部换新：bg-map、bg-board、map-node-current/cleared/locked、icon-lock、tray-hand、drop-zone、meld-pool、hud-remaining、hud-level、hud-score、counter-panel、plaque-title、btn-round、btn-disabled、frame-tutorial、toast-capsule）
- apps/game/mahjong-roguelike/source-assets/seaside-forge-20261231/（forge 管线原始生成图 + processed 后处理产物 + prompts/STYLE.txt 风格锚）
- apps/game/mahjong-roguelike/cocos/hulebu-cocos-3.8.8/assets/resources/ui/hulebu/seaside-20261216/（管线产物，63 项 manifest）
- 技能安装：agent-sprite-forge 新版 5 子技能（generate2dsprite/generate2dmap/generate2dmedia/video2dsprite/codeart2d）装入 ~/.codex/skills/，旧版备份 .bak-20261231；codex CLI 升级 0.144.5 → 0.180.0；venv 补装 scipy 1.18.1

## 实现内容

地图页与牌局页 18 张海风素材用新管线重做：pptoken gpt-image-2.6 直连生成（统一风格锚 STYLE.txt：绿松石海+珊瑚红+香蕉黄+粗可可描边矢量卡通），透明组件经 generate2dsprite process（native_alpha + alpha-hygiene both）做 alpha 清理与 QC；tray-hand 透明通道两次生成失败，改洋红底 + chroma_key + despill-radius 1 通过。所有组件 qa_status=pass。

## 验证命令与结果

- npm exec -w packages/shared vitest -- run → 687/687 通过
- forge process QA：18 张全部 pass（tray-hand 初跑 key_ring_spill=0.42 warn，加 despill 后 pass）
- CDP 真实点击验收：登录 → 大厅 → 地图页 → 点击当前关进入牌局 → 返回大厅，390x844 与 1280x720 双视口截图确认新素材渲染正常

## 关键决策

- 生成路由选 pptoken 直连而不是 forge 的 codex-cli 本地路由：本机 codex CLI 子进程 workspace routing discovery 超时（0.144.5 与桌面版 0.180.0-alpha 都复现），pptoken 是本项目已验证的生产路由；forge 管线的价值落在后处理与 QC 层，不依赖生成路由。
- 透明组件优先 native_alpha（生成器原生透明），失败时降级洋红底 chroma_key + despill，按技能文档的 spill 修复路径执行。

## 风险点

- codex-cli 本地路由在本机不可用（workspace routing 超时），forge_doctor 的 VERIFIED 证明未记录；若以后想用 CLI 路由需先排查。
- 素材整体换新后，与大厅/登录页（未重做）的色差需 Lee 目检确认；快速验证：预览进大厅→地图→牌局各截图对比。

## 遗留问题

- 大厅与登录页素材未在本轮重做（Lee 本轮只点了地图页与牌局页）。
