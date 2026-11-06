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

待执行。

## 第 3 轮

待执行。

## 最终验证

待执行。
