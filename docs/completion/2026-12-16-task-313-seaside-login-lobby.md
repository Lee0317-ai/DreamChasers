# T313：胡了卜薄荷海风登录与大厅换皮

- 任务编号：T313。负责人：Lee。日期：2026-12-16。
- 授权：方向 2 已定稿；Lee 授权继续实施（对话「2」）。
- 修改文件：
  - GameSceneController.ts（局外 Catalog 49 处引用 qcartoon→seaside；背景解析器新增 title→bg-login 分支；大厅导航/入口图标语义化；头像与主旅程卡换泳圈萝卜吉祥物；高阶奖励图标配平为 hint/shuffle/undo/trophy 消除重复；微信登录与继续旅程按钮文字白→深可可；底导航未选中标签奶油白→深可可；身份区加香蕉徽章衬底+副标题改深棕）
  - packages/shared/src/hulebu-lovart-ui.test.ts、hulebu-sticker-ui.test.ts（T308 贴纸陈旧断言更新到海风）
  - packages/shared/src/hulebu-seaside-ui.test.ts（补 T313 接线断言）
  - packages/shared/src/mahjong-cocos-project.test.ts（同链路 V3/坐标陈旧断言更新；任务分片已补充该文件进允许范围）
- 实现内容：局外 meta-flow 全链路（登录、大厅、模式、地图、成长、图鉴、高阶）统一为海风组件；登录观赏位独立 bg-login；修复三处可读性问题（香蕉黄底白字、奶油导航白字、身份区文字压灯串）。
- 验证命令：vitest 5 套件；tsc；docs:sync；git diff --check；390×844 与 1280×720 Creator 预览截图。
- 验证结果：78/78 全绿；tsc exit 0；390×844 登录/大厅截图确认无黑边无拉伸、文字可读、入口图标齐全；1280×720 登录无黑边。
- 遗留问题：
  - 本机内置浏览器合成点击（Playwright/原生/CDP 三路）未能进入 Cocos 画布，改用直调 startPreviewAuth 验证流程渲染正常；输入链路代码本轮未改动，沿用 T301/T308 已验收实现，建议下一轮用既有驱动脚本补一次真实点击回归。
  - Creator 预览对运行期源码改动不重编译，需重启预览进程生效。
  - 大厅身份副标题位置可再微调（当前压在徽章下缘，可读）。
  - 局内牌局、弹层提示、特效调性仍是非海风样式，待后续任务跟进（候选 T314/T315/T316）。
  - 未提交、未推送。
