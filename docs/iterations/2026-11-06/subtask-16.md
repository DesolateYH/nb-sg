# 16 状态与恢复：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-16-20261106`
- 分支：`DesolateYH/iterate-16-20261106`；起点：`9971457`。
- 初始 `git status --short` 无输出；未发现需要保留的现有未跟踪文件。
- 已阅读 `CLAUDE.md` 和本日 `plan.md`；仅编辑任务所有权文件及本日志，不访问远端、不切分支、不改官方数值或数据库。
- 依赖：软链本 worktree 的 `node_modules` 到 `/Users/ws.qiu/orca/projects/nb-sg/node_modules`，未安装或升级依赖。
- 执行方式：显式派出三个子任务，按第 1 轮 → 第 2 轮 → 第 3 轮串行执行；子任务不提交，负责人审查、验证并本地提交。
- 验证：每轮使用 `npx vitest run --maxWorkers=1 <相关文件>`；最终运行本任务定向测试、`npm run typecheck`、`git diff --check`，不运行全量。

## 第 1 轮

### 子任务与审计结论

- 子任务：`round1_status`，只读审计 `shared/status.ts` 及调用方，编辑 `tests/status.test.ts` 和本节，不提交。
- 结论：**审计/测试强化，未修复产品代码**。未发现有调用依据的安全产品修复；没有真实红结果，不将本轮记为产品缺陷修复。
- 调用依据：`server/combatResolve.ts` 的 `applyAll` 将技能/怪物 `applies` 原样交给 `applyStatus`；`shared/classes.ts`、`shared/mobs.ts` 的实际持续时间都是正常正值。`shared/sim.ts` 的玩家与怪物子步都先调用 `tickStatuses`，后读取动作封锁/移速。`docs/superpowers/specs/2026-08-22-status-system-design.md` §5.1 明确最近强度覆盖、持续时间只延长。
- 当前实现已正确：刷新保留 `acc`；状态跳只累积 `min(dt, remain)` 的有效时长；到期移除整条实例；重新施加创建一层、零累计时间的新实例。

### 实际改动

仅新增 5 条场景回归：

1. 临近跳点刷新，下一跳保留累计节奏并采用最近的强度。
2. 临近跳点叠层，下一跳采用最近强度 × 当前层数。
3. 多种状态同一步到期，分别按有效时长结算，不因相邻项删除漏跳。
4. 已有累计零头时以大 `dt` 跨越到期点，不能补算状态到期后的跳。
5. 叠层状态到期后重新施加，不能继承旧层数或 `acc` 零头。

### 真实验证

命令均为 `npx vitest run --maxWorkers=1 tests/status.test.ts`：

| 阶段 | 退出码 | 真实输出摘要 |
| --- | --- | --- |
| 修改前基线，18:13:26 | 0 | `Test Files 1 passed (1)`；`Tests 39 passed (39)` |
| 首批 3 条审计回归，18:14:01 | 0 | `Test Files 1 passed (1)`；`Tests 42 passed (42)` |
| 全部 5 条审计回归，18:14:28 | 0 | `Test Files 1 passed (1)`；`Tests 44 passed (44)` |

本轮无产品代码改动、无签名改动、无平衡数值改动。测试不约束不同状态的返回顺序，只核对每个状态跳的数量/金额、到期清理和重新施加行为。

负责人逐项审查差异及调用依据，确认仅上述测试变更；独立复跑同一命令（18:15:07）得到 `Test Files 1 passed (1)`、`Tests 44 passed (44)`，退出码 0。`git diff --check` 无输出、退出码 0；初始 `npm run typecheck` 同样退出码 0。

## 第 2 轮

### 子任务与审计结论

- 子任务：`round2_regen`，在第 1 轮提交 `6deca5fc2b7f6b3f7ed4e236949c49d9f57fd570` 后串行启动；只修改 `tests/regen.test.ts` 和本节，不提交。
- 结论：**审计/测试强化，未修复产品代码**。`shared/regen.ts` 的百分比和整跳取整符合已有规则；实际生命上限来自职业/怪物属性、时间来自正值固定 tick，没有调用依据支持添加无效输入补救或改变最小恢复量。本轮没有真实红结果，不记作产品缺陷修复。
- 调用依据：`server/loop.ts` 的 `applyInputs`/`stepMobs` 先结算状态跳，`runTick` 随后调用 `regenAll`。`server/combatResolve.ts` 的 `applyPlayerStatusTick`/`applyMobStatusTick` 将 DoT 分派到 `hurtPlayer`/`hurtMob`，每跳都把目标的 `combat` 置回 `OUT_OF_COMBAT_S`。`regenAll` 在战斗中清零 `regenAcc`，对死亡实体清零 `combat` 与 `regenAcc`；玩家回血按实际 HP 增量发事件并封顶。
- 当前这些流程已正确；没有修改其他任务所有权的 `server/combatResolve.ts`、`server/loop.ts`、共享类型或测试基建。

### 实际改动

新增 5 个执行用例（其中死亡场景参数化为玩家、怪物 2 个用例）：

1. 真实蛇咬上毒后移除攻击源，用 `runTick` 推进遗留中毒：后续两跳持续阻止脱战恢复，最后一跳后重新等待脱战，随后恢复。
2. 同样用真实世界 tick 推进怪物的追魂：攻击源离开后，后续 DoT 仍刷新怪的战斗状态，到期并等待脱战后恢复。
3. 玩家死亡时清空战斗倒计时与接近整跳的恢复零头，不回血或发治疗事件。
4. 怪物死亡时遵循相同清零行为。
5. 距满血仅差 1 点时，最后一跳只发实际 `amount: 1`，后续整跳不发空治疗事件。

两条状态场景通过公开 `runTick` 运行原有的模拟/结算/恢复顺序；移除无关攻击源，避免 AI 继续攻击干扰恢复结论。房间不带持久化仓储、不启动网络服务、不接触数据库。

### 真实验证与前轮复核

命令均为 `npx vitest run --maxWorkers=1 tests/regen.test.ts`：

| 阶段 | 退出码 | 真实输出摘要 |
| --- | --- | --- |
| 修改前基线，18:15:55 | 0 | `Test Files 1 passed (1)`；`Tests 15 passed (15)` |
| 新增 5 个审计用例，18:18:06 | 0 | `Test Files 1 passed (1)`；`Tests 20 passed (20)` |

`git diff --check` 无输出，退出码 0。只读复核第 1 轮提交及测试：5 条场景分别保护刷新节奏、最新叠层强度、相邻状态同时到期、已有零头跨期及重新施加；不要求不同状态跳的顺序，没有改变现有玩法。未发现第 1 轮需要修正之处。

负责人逐项审查差异，确认运行真实世界 tick 的两条场景没有额外攻击源、数据库或网络副作用；独立复跑同一命令（18:19:19）得到 `Test Files 1 passed (1)`、`Tests 20 passed (20)`，退出码 0；`git diff --check` 无输出、退出码 0。

## 第 3 轮

### 子任务与审计结论

- 子任务：`round3_combat`，在第 2 轮提交 `1f61360997260707c28f5f1c64485aa0efccb4a9` 后串行启动；只修改 `tests/combat.test.ts` 和本节，不提交。
- 结论：**审计/测试强化，未修复产品代码**。实际调用使用正值半径和技能规格；`inRange` 的严格外切规则、`inLine` 的前后/双侧范围均有明确实现与注释。未发现有真实调用依据的低风险产品缺陷；本轮无真实红结果，不将新增审计用例计作缺陷修复。
- 调用依据：`client/scenes/GameScene.ts` 的 `pressSlot` 使用 `lockRangeOf`，对怪/切磋对手分别传 `MOB_R`/`PLAYER_R` 给 `inRange`；无目标时由 `nearestLockable` 使用相同射程和候选半径。`server/combatResolve.ts` 的 `applyTargeted` 对这两种目标传相同半径给 `inRange`；`applyLineAoe` 由点击相对坐标的 `atan2` 取得朝向，再调用 `inLine`。`shared/sim.ts` 也从 `lockRangeOf` 读取需锁定的原型。
- `docs/superpowers/specs/2026-08-26-auto-lock-and-auto-pickup-design.md` §1.2 规定自动锁定与结算共享射程判定；既有 `tests/lockTarget.test.ts` 已覆盖合成候选的基础锁定规则。本轮聚焦真实规格、世界坐标与方向，未改旧签名或已有规则。

### 实际改动

新增 6 个执行用例：

1. 剑侍实际 `targeted` 普攻对怪的锁定/命中，在世界出生点左侧的内侧、恰好外切、外侧判定一致。
2. 相同实际招式对切磋玩家使用 `PLAYER_R`，核验同一组边界。
3. 向右施放实际灵脉结络规格时，世界出生点下的前后、双侧及端点范围正确。
4. 向下朝向遵循相同范围。
5. 向左朝向遵循相同范围。
6. 向上（负角度）朝向遵循相同范围。

线形用例用四向整数轴放置目标，不复用被测函数的三角投影作为期望；在每条边内外留 1px，避免将浮点边界或未明确的角落几何取舍固化为新规则。射程、宽度、半径和世界坐标均引用现有数据，没有新增或修改平衡参数。

### 真实验证与前轮复核

命令均为 `npx vitest run --maxWorkers=1 tests/combat.test.ts`：

| 阶段 | 退出码 | 真实输出摘要 |
| --- | --- | --- |
| 修改前基线，18:20:10 | 0 | `Test Files 1 passed (1)`；`Tests 23 passed (23)` |
| 新增 6 个审计用例，18:23:09 | 0 | `Test Files 1 passed (1)`；`Tests 29 passed (29)` |

`git diff --check` 无输出，退出码 0。只读复核前两轮：第 1 轮约束刷新/叠层/有效时长交界，不要求状态间顺序；第 2 轮使用真实 `runTick`，移除额外攻击源后验证遗留 DoT 与恢复、死亡清零及治疗实际金额。未发现需要修正之处。

本轮只验证共享领域几何与调用契约，未启动 Phaser、网络或数据库，也未做真实客户端操作验证；最终联跑、类型检查和本地提交由负责人执行。

## 最终验证与交付

负责人审查三个子任务全部差异，确认没有修改 `shared/status.ts`、`shared/regen.ts`、`shared/combat.ts` 或其他产品代码；没有改签名、官方数值、平衡参数、地形或 schema，也没有修改其他任务目录。三个子任务均已完成并退出，没有派出第 4 个子任务。

| 顺序 | 原生子任务 | 新增用例 | 单文件结果 | 本轮性质 |
| --- | --- | --- | --- | --- |
| 1 | `/root/round1_status` | 5 | 39 → 44，通过 | 审计/测试强化，未修复产品代码 |
| 2 | `/root/round2_regen` | 5 | 15 → 20，通过 | 审计/测试强化，未修复产品代码 |
| 3 | `/root/round3_combat` | 6 | 23 → 29，通过 | 审计/测试强化，未修复产品代码 |

三轮合计新增 16 个执行用例。没有可复现且具有安全修复空间的产品缺陷，因此没有真实红阶段；未制造失败、未将这些用例标为缺陷修复。

最终负责人验证（第三轮完成后，18:25:06）：

```text
$ npx vitest run --maxWorkers=1 tests/status.test.ts tests/regen.test.ts tests/combat.test.ts tests/lockTarget.test.ts
Test Files  4 passed (4)
     Tests  104 passed (104)
Duration  3.70s
exit 0

$ npm run typecheck
> nb-sg@1.0.0 typecheck
> tsc --noEmit
exit 0

$ git diff --check
无输出，exit 0
$ git diff 9971457 --check
无输出，exit 0
```

其中 104 个用例为状态 44、恢复 20、战斗几何 29、既有锁定契约 11。最终联跑同时作为负责人对第三轮 6 条回归的独立验证；新增几何断言使用整数坐标轴构造实际场景，不复用实现计算期望。

变更文件仅有：

- `tests/status.test.ts`
- `tests/regen.test.ts`
- `tests/combat.test.ts`
- `docs/iterations/2026-11-06/subtask-16.md`

每轮均由负责人验证后本地提交，子任务均未提交。第 1 轮：`6deca5fc2b7f6b3f7ed4e236949c49d9f57fd570`；第 2 轮：`1f61360997260707c28f5f1c64485aa0efccb4a9`；第 3 轮提交包含本节最终验证记录，可由 `git log -3 --oneline` 精确核对，完整 SHA 随 Orca 完成回报提供。

遗留风险/边界：没有已知阻塞；本任务未发现可安全修复的产品缺陷。按任务要求未运行全量，交由协调会话集中执行；未进行 Phaser/真实客户端操作或联网 e2e，未访问远端、生产或部署。未定义跨状态同时跳的结算优先级，也未将没有调用依据的非法数值防御扩为本轮改动。
