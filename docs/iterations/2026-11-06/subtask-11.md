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

待执行。

## 最终验证

待执行。
