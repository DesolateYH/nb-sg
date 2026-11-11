# 11 战斗命中和弹道：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-11-20261106`
- 分支：`DesolateYH/iterate-11-20261106`；起点：`9971457`。
- 开始时 `git status --porcelain=v1` 无输出，没有已有未跟踪文件；缺失的 `node_modules` 已按授权软链到 `/Users/ws.qiu/orca/projects/nb-sg/node_modules`。
- 已读取 `CLAUDE.md`、本日 `plan.md` 和用户规范。仅修改 `server/combatResolve.ts`、`shared/proj.ts`、`shared/aim.ts`、本任务新增测试与本日志；不切分支、不访问远端、不修改数值/地形/schema/其他任务模块。
- 三个子任务严格按第 1 → 2 → 3 轮串行执行，各自审计调用依据、先真实运行回归、再最小修复；子任务不提交，负责人审查并复跑后本地提交。
- 每轮会在下方记录审计依据、实际红绿输出摘要、负责人验证和提交。场景原本正确时明确记为审计/测试强化，不制造失败。

## 第 1 轮

- 子任务：`round_1`，独立完成审计、回归与修复，未提交；负责人随后复核与提交。
- 依据：`docs/superpowers/specs/2026-08-20-topdown-moba-pivot-design.md` §4.7 明确普攻锁定必中、追踪到达目标即命中、`maxRange` 保留为脱手距离；`resolvePlayerAction → spawnProjectile` 保存锁定 `targetId`，`stepProjectiles` 虽按该 ID 追踪，却按几何遍历命中所有怪、优先命中当前切磋对手，导致挡路者截胡和失效旧弹误伤新对手。
- 实际修复：在 `shared/proj.ts` 定义弹丸目标资格规则 `projectileCanHit`（锁定弹只允许出膛目标，`targetId: null` 保留既有碰撞路径），由服务端命中编排调用。未改出膛距离、速度、追踪、超程销毁或技能数值。
- 新增 `tests/combatIteration.test.ts` 的 3 个真实应用路径回归：锁怪时另一只怪挡路、锁切磋对手时怪挡路、锁怪出膛后原目标死亡并开始新切磋。
- 红：`npx vitest run --maxWorkers=1 tests/combatIteration.test.ts`，退出码 1，`Test Files 1 failed (1)`、`Tests 3 failed (3)`；前两例挡路怪 HP 实得 67、期望 80，第三例新对手 HP 实得 147、期望 160（均是错误命中，非环境错误）。
- 绿：`npx vitest run --maxWorkers=1 tests/combatIteration.test.ts tests/server.skills.test.ts tests/duel.test.ts tests/projKinds.test.ts`，退出码 0，`Test Files 4 passed (4)`、`Tests 87 passed (87)`。既有无锁定弹丸状态传递回归、超程自灭、切磋追踪、弹丸分类均通过。
- 候选边界：既有用例明确允许超程弹丸出膛后自灭，未加出膛距离拦截；持续伤害缺少野外/切磋来源、场次信息，修复需改本任务外共享状态类型，未在此轮修改。旧弹跨同一对手的新切磋场次仍缺少场次标识，留给后续审计判定安全空间。
- 负责人复核：已审查规则位置、全部命中调用与 3 条回归，确认未更改超程/地图/数值规则；独立运行 `npx vitest run --maxWorkers=1 tests/combatIteration.test.ts tests/server.combat.test.ts tests/server.skills.test.ts tests/duel.test.ts tests/projKinds.test.ts tests/aim.test.ts`，退出码 0，`Test Files 6 passed (6)`、`Tests 106 passed (106)`；`git diff --check` 退出码 0。提交信息：`fix(弹丸): 避免锁定攻击被其他目标截走`。

## 第 2 轮

- 子任务：`round_2`，先复核第 1 轮提交 `825aba3232da9344c7c136ec7811bd6c1f7e9dee` 的锁定/无锁定分支，再独立审计命中后的战斗计时；未提交，交负责人复核。
- 依据：`tests/regen.test.ts` 已明确“打人也算进战斗”，`hurtMob` 会刷新攻击方与目标双方的 `combat`；但 `applyTargeted`、`applySelfAoe`、`applyGroundAoe`、`applyLineAoe` 和 `stepProjectiles` 的切磋命中统一走 `hurtDuel`，原实现只刷新受击方，未挨打的输出者仍可由 `regenAll` 脱战回血。
- 实际修复：在 `hurtDuel` 命中编排里复用 `duelFoe(room, target)` 解析当前攻击方，刷新其战斗计时，与既有打怪语义一致。仅增加 3 行（含注释），未改签名、计时常量、伤害、治疗数值、认输还血或无命中路径；没有把发射弹丸当作命中。
- 新增 `tests/combatIterationDuel.test.ts` 共 6 条：近战/弹丸真实命中后输出者不再被动回血，三种范围攻击都刷新双方计时，以及未命中时继续正常脱战回血的阴性对照；角色等级与生命由现有职业规则派生，未伪造技能定义。
- 红：`npx vitest run --maxWorkers=1 tests/combatIterationDuel.test.ts`，退出码 1，`Test Files 1 failed (1)`、`Tests 5 failed | 1 passed (6)`。近战输出者 HP 实得 65、期望 60；弹丸输出者实得 51、期望 47；三种范围攻击输出者 `combat` 实得 0、期望 6；未命中阴性对照通过，失败均为目标行为回归。
- 绿：`npx vitest run --maxWorkers=1 tests/combatIterationDuel.test.ts tests/combatIteration.test.ts tests/regen.test.ts tests/duel.test.ts tests/server.skills.test.ts tests/server.combat.test.ts`，退出码 0，`Test Files 6 passed (6)`、`Tests 112 passed (112)`；既有认输还血、场外打怪、脱战恢复及第 1 轮追踪弹回归均通过。`git diff --check` 退出码 0。
- 边界：本轮只修复实际命中后漏记攻击方参战；未变更辅助范围、阵法攻击对象、持续伤害来源或切磋场次标识，前轮记录的跨场次旧弹和状态来源风险仍未处理。
- 负责人复核：已检查 `hurtDuel` 所有近战、弹丸、范围命中入口及无命中阴性对照；独立复跑上述 6 文件命令，退出码 0，`Test Files 6 passed (6)`、`Tests 112 passed (112)`；`git diff --check` 退出码 0。提交信息：`fix(切磋): 命中时记录输出方参战以停止脱战回血`。

## 第 3 轮

- 子任务：`round_3`，复核前两轮提交 `825aba3232da9344c7c136ec7811bd6c1f7e9dee`、`20d213f8de1a5addf6f409b4a40c683280d9003f` 后，独立审计阵法生命周期；未提交，交负责人复核。
- **审计/测试强化，未修复产品代码。** 当前 `resolvePlayerAction → placeArrowField / placeTrapField → clearOwnFields → stepFields` 的候选均已正确：替换按 owner 跨种类清理，陷阱跳过死怪并单次触发，箭阵只选择最近的存活怪，空场不消耗就绪状态，到期先移除再结算。未据此修改玩法或制造失败。
- 依据：`shared/classes.ts` 的现有箭阵/旋箭阵技能定义、`shared/types.ts` 的 `FieldState` 说明与 `server/combatResolve.ts` 的生命周期实现一致；既有 `tests/server.skills.test.ts` 主要覆盖单阵法放置、同种替换、单怪触发、间隔和最终消失，缺少跨种类、多 owner、同 tick 多怪与到期入场组合。
- 新增 `tests/combatIterationFields.test.ts` 共 9 条真实出招场景：箭阵→陷阱与陷阱→箭阵各 1 条，替换不删另一玩家同位置阵法 1 条，死怪在前且两活怪同踩只眩晕一只 1 条，死怪独处不消耗陷阱且后来活怪可触发 1 条，箭阵跳过近处死怪只打最近活怪 1 条，空阵就绪后入场立即攻击且下一 tick 不重复 1 条，箭阵/陷阱到期 tick 不影响刚入场目标各 1 条。均从现有招式表选槽位，未重写技能、duration 或 ttl。
- 首次验证（不存在红阶段）：`npx vitest run --maxWorkers=1 tests/combatIterationFields.test.ts`，退出码 0，`Test Files 1 passed (1)`、`Tests 9 passed (9)`，命令总耗时 41.37 秒，测试执行 26ms；未发生行为断言失败。
- 相关回归验证：`npx vitest run --maxWorkers=1 tests/combatIterationFields.test.ts tests/combatIteration.test.ts tests/combatIterationDuel.test.ts tests/server.skills.test.ts tests/duel.test.ts tests/regen.test.ts tests/server.combat.test.ts`，退出码 0，`Test Files 7 passed (7)`、`Tests 121 passed (121)`；耗时 81.46 秒，测试执行 914ms。`git diff --check` 退出码 0。
- 负责人复核：已审查全部 9 条断言及真实招式创建路径，确认无新增大参数签名、无产品代码或官方数值改动；独立复跑最终 9 文件命令，136/136 通过（见下）。提交信息：`test(阵法): 覆盖替换隔离与触发到期边界`。
- 范围取舍：阵法攻击对象仍按既有定义只选怪，未把切磋对手加入箭阵/陷阱；离场/死亡后阵法是否应立即消失缺少当前明文约束，未擅自调整。前轮已记录的切磋旧弹场次与持续状态来源缺少共享类型，仍保留为跨模块风险。

## 最终验证

- 三个子任务按 `round_1 → round_2 → round_3` 串行完成；子任务均未提交，负责人逐轮审查并提交。第 1 轮本地提交 `825aba3232da9344c7c136ec7811bd6c1f7e9dee`，第 2 轮本地提交 `20d213f8de1a5addf6f409b4a40c683280d9003f`；第 3 轮提交包含本日志，最终 SHA 随 Orca 完成回报提供。
- 实际变更文件：`server/combatResolve.ts`、`shared/proj.ts`、`tests/combatIteration.test.ts`、`tests/combatIterationDuel.test.ts`、`tests/combatIterationFields.test.ts`、`docs/iterations/2026-11-06/subtask-11.md`。`shared/aim.ts` 仅审计，未修改；既有相关用例保持只读。
- 本任务新增测试 18 条（3 + 6 + 9）；前两轮有真实红绿，第 3 轮首次即绿，属于测试强化，不计为产品缺陷修复。
- 负责人最终定向命令：`npx vitest run --maxWorkers=1 tests/combatIteration.test.ts tests/combatIterationDuel.test.ts tests/combatIterationFields.test.ts tests/server.combat.test.ts tests/server.skills.test.ts tests/duel.test.ts tests/regen.test.ts tests/aim.test.ts tests/projKinds.test.ts`。
- 真实输出：退出码 0，`Test Files 9 passed (9)`、`Tests 136 passed (136)`；总耗时 10.26 秒，测试执行 396ms。
- `npm run typecheck`：退出码 0，输出 `tsc --noEmit`，无类型错误。`git diff --check`：退出码 0。
- 遗留风险与交接：弹丸只保存目标 ID，没有切磋场次 ID，同一对手快速结束后重开切磋的旧弹隔离仍未解决；持续状态跳缺少野外/切磋来源，`applyPlayerStatusTick` 的 DoT 统一走 `hurtPlayer`，无法在不误改野外伤害的前提下仅按当前切磋关系改成非致死结算。后者需要共享状态来源类型和场次清理配合，已超出本任务所有权，交协调会话统筹。
- 验证边界：只运行上述定向测试与类型检查；全量、构建与跨任务集成由协调会话集中执行。没有访问远端、生产、部署或主工作区，没有修改依赖版本、共享类型、测试基建、地图、schema 或平衡数值。
