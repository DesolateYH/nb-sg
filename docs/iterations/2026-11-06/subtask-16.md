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

待执行。

## 最终验证与交付

待执行。
