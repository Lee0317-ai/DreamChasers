# T295 塔防自走棋新游戏《余烬方阵》设计文档

- 任务编号：T295
- 任务名称：塔防自走棋新游戏《余烬方阵》（ember-phalanx）设计立项与设计文档
- 负责人：Lee
- 提出日期：2026-08-28
- 对应变更卡：IDEA-20260828-01
- 优先级：P1
- 状态：进行中
- 迁移说明：2026-08-28 Lee 决策将本项目迁出 DreamChasers，独立仓库维护于 `/Users/lee/Desktop/Lee/ember-phalanx/`；设计文档全部迁至该仓库，DreamChasers 侧仅保留本任务记录作为决策历史，不再维护模块文档。

## 1. 任务目标

产出《余烬方阵》模块的完整设计文档，覆盖：

1. 核心玩法循环（塔防 + 自走棋 + 局内盲盒）。
2. 迷宫系统（随机路网、随机尺寸、施工属性格、堵/补块）。
3. 队长系统、升星合成、盲盒奖励池。
4. 伪 3D 等距视角与 UI 关键画面。
5. 平台三步走路线（Web 原型 → TapTap 手游 → Steam 增强版）。
6. 里程碑与原型验证标准。

## 2. 允许修改的文件范围

- 迁出前原为 `docs/modules/ember-phalanx/**`（已删除，文档迁至独立仓库）
- `docs/tasks/CHANGE_INTAKE.md`
- `docs/tasks/TASK_BOARD.md`（追加 T295 行）
- `docs/tasks/CLAIMS.md`（追加 T295 行）
- `docs/tasks/NEXT_ID.md`
- `docs/tasks/items/T295-ember-phalanx-design-doc.md`
- `docs/tasks/claims/T295-lee.md`
- `docs/status/CURRENT_STATUS.md`
- `docs/progress/2026-08-28-lee.md`
- docs:sync 自动生成的主文档摘要区

## 3. 禁止修改的文件范围

- `docs/modules/mahjong-roguelike/**`
- `apps/**`、`packages/**`（本任务不写代码）
- T291/T293/T294 等其他任务的分片与领取文件

## 4. 验收标准

1. （迁出前）`docs/modules/ember-phalanx/` 下五件套齐全。
2. （迁出前）`DESIGN.md` 覆盖上述第 1 节列出的全部内容。
3. 所有新增 Markdown 文件 UTF-8 无 BOM。
4. `npm run docs:sync` 执行成功。
5. `git diff --check` 无空白错误。
6. 迁出后：设计文档验收与后续审阅改在独立仓库 `/Users/lee/Desktop/Lee/ember-phalanx/` 进行。

## 5. 工作记录

- 2026-08-28：登记变更卡 IDEA-20260828-01，创建本分片与领取记录，开始撰写设计文档。
- 2026-08-28：完成设计文档六件；同日 Lee 决策迁出为独立项目，删除 `docs/modules/ember-phalanx/`，文档迁至 `/Users/lee/Desktop/Lee/ember-phalanx/` 并完成独立仓库首次提交。
