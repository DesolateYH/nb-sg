# 14 共享运动模拟：三轮自我迭代

工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-14-20261106`。

执行边界：只改 `shared/sim.ts`、本任务新测试及本日志；不切分支、不访问远端、不改官方数值、地形、数据库或其他任务文件。初始 `git status --short` 为空；依赖通过软链 `node_modules -> /Users/ws.qiu/orca/projects/nb-sg/node_modules` 复用，未安装或升级依赖。

执行方式：显式串行派出三个子任务，每轮先审计调用与现有规则，发现安全缺陷时先跑真实失败回归，再最小修复并跑绿；候选已正确则如实记录审计/测试强化。子任务不提交，负责人审查、独立复跑并本地提交。

## 第 1 轮

子任务：`/root/round1_player_lifecycle`，已执行；产品缺陷修复，新增 2 个场景回归。子任务未提交，留负责人独立复核。

审计依据：`server/combatResolve.ts` 的 `hurtPlayer` 死亡分支只设置 `dead`、`respawn`、`anim`；`server/loop.ts` 每子步调用共享 `stepPlayer`，客户端 `client/net/Reconciler.ts` 的预测和重放也使用它。原死亡分支只清 `castTarget`，没有清 `castRemain`、`castSlot`；因此真实技能起手后死亡会保留 0.6 秒蓄气，复活下一步仍进入旧蓄气分支，吞掉移动命令，随后可能在出生点完成旧技能。怪物死亡分支已有 `windup = 0`，支持死亡中断起手的不变量。

改动：在 `shared/sim.ts` 玩家死亡分支清零 `castRemain`、将 `castSlot` 还原为 `-1`；保留既有技能冷却、复活时机和其他规则。`tests/simulationIteration.test.ts` 使用真实阴阳士 slot 1 起手，分别覆盖死亡当步完整清理、完整死亡复活后立即移动且不再产生旧 `castDone`。

真实红：`npx vitest run --maxWorkers=1 tests/simulationIteration.test.ts`，退出码 1，`Test Files 1 failed (1)`、`Tests 2 failed (2)`、`Duration 4.16s`；失败分别为 `expected 0.6 to be +0`、`expected 2400 to be greater than 2400`。失败原因均为旧蓄气状态残留，非测试环境错误。

真实绿：`npx vitest run --maxWorkers=1 tests/simulationIteration.test.ts tests/sim.respawn.test.ts tests/sim.player.test.ts`，退出码 0，`Test Files 3 passed (3)`、`Tests 30 passed (30)`、`Duration 9.94s`。未改公共签名、官方数值或其他任务模块。

负责人复核：已检查实际调用链、完整差异及两条回归；独立执行 `npx vitest run --maxWorkers=1 tests/simulationIteration.test.ts tests/sim.player.test.ts tests/sim.respawn.test.ts tests/sim.move.test.ts`，退出码 0，4 文件、45 用例通过（3.89s）。`git diff --check` 通过；本轮本地提交信息为 `fix(模拟): 死亡时中断蓄气避免复活续放旧技能`。

## 第 2 轮

子任务：`/root/round2_cast_start`，已执行；产品缺陷修复，新增 2 条失败回归和 1 条无蓄气技能对照。子任务未提交，留负责人独立复核。

审计依据：`server/loop.ts` 的 `applyInputs` 把本子步命令交给 `stepPlayer`，立即结算其动作；`client/net/Reconciler.ts` 的 `predict` 与重放同样调用共享模拟。`shared/sim.ts` 既有蓄气分支明确“不可移动、不可再出招”，但只在应用新命令之前检查 `castRemain`，导致 `applyCommand` 新设蓄气后仍执行追击、`advance` 和普攻：移动中多走一个子步，射程内会夹带普攻并把 `anim` 覆盖成 `attack`。

改动：应用命令后若刚进入蓄气，清零派生速度并立即返回本步已产生的状态动作；保留已有路径、移动落点、锁定、技能冷却及完整 `castTime`，等蓄气结束再继续。删除已不适用的末尾蓄气动画补丁注释及冗余判断，没有改变公共签名或官方数值。新增回归覆盖实际移动命令后起手全程不移动且完成后沿原路继续、锁定近目标起手不普攻且完成后恢复普攻；无蓄气的仙术士回春术对照仍立即生效并继续移动。测试构造器按覆盖的职业派生生命和技能槽，保证对照场景使用对应职业配置。

真实红：`npx vitest run --maxWorkers=1 tests/simulationIteration.test.ts`，退出码 1，`Test Files 1 failed (1)`、`Tests 2 failed | 3 passed (5)`、`Duration 951ms`；失败分别为起手后 x 从 `2403.3333333333335` 多走到 `2406.666666666667`、动作实际多出 `[{ type: 'attack' }]`。无蓄气对照及第 1 轮两条回归当时已通过，没有伪造失败。

真实绿：`npx vitest run --maxWorkers=1 tests/simulationIteration.test.ts tests/sim.player.test.ts tests/sim.move.test.ts tests/reconciler.test.ts tests/server.skills.test.ts tests/rangeSlack.test.ts`，退出码 0，`Test Files 6 passed (6)`、`Tests 124 passed (124)`、`Duration 5.87s`。`git diff --check` 通过。

负责人复核：已检查完整差异、起手返回的位置及路径保留/无蓄气对照；独立复跑同一条 6 文件命令，退出码 0，124 用例通过（15.95s）。`git diff --check` 通过；本轮本地提交信息为 `fix(模拟): 蓄气起手立即停步避免夹带普攻`。第 1 轮已提交为 `6099aa96dec2dbe58b52299e00f981be5c21441f`。

## 第 3 轮

子任务：`/root/round3_respawn_actions`，已执行；产品缺陷修复，新增 2 条失败回归和 2 条存活状态跳对照。前一轮负责人已提交为 `91804532cc0c2e059fec92916343a5afa6ad342a`；本轮子任务不提交，留负责人独立复核。

审计依据：`shared/sim.ts` 的 `stepPlayer`、`stepMob` 在检查死亡前调用 `tickStatuses`，把本步到点的状态跳缓存进 `actions`；死亡分支在复活时先将 `dead` 还原为 `false`、血量设为上限、清空状态，然后返回缓存动作。`server/loop.ts` 紧接着调用 `applyPlayerStatusTick` / `applyMobStatusTick`；二者只按结算时的 `dead` 拦截，因此本步刚复活的实体会被上一条命的状态跳再次扣血。这与现有“满血复活、清状态避免复活又被毒”的注释和测试约定冲突。

改动：两个死亡分支均返回空动作数组，丢弃死亡子步预先产生的旧状态跳；保留状态倒计时、攻击/技能冷却、复活时机及所有存活动作流程。新增玩家中毒与怪物追魂在复活子步到点的回归，按真实服务端顺序消费模拟动作并断言仍然满血、状态清空且无旧动作，额外断言冷却照常递减；另以两个存活对照验证正常状态跳仍返回并实际扣血。没有改公共签名、数值、共享类型或服务端文件。

真实红：`npx vitest run --maxWorkers=1 tests/simulationIteration.test.ts`，退出码 1，`Test Files 1 failed (1)`、`Tests 2 failed | 7 passed (9)`、`Duration 1.21s`；失败分别为复活玩家实际血量 `87` 而应为上限 `90`、重生怪物实际血量 `35` 而应为上限 `40`。两条存活状态跳对照及前两轮 5 条用例均通过，失败不是环境或测试构造错误。

真实绿：`npx vitest run --maxWorkers=1 tests/simulationIteration.test.ts tests/sim.player.test.ts tests/sim.respawn.test.ts tests/sim.mob.test.ts tests/server.skills.test.ts tests/status.test.ts tests/eliteSlam.test.ts`，退出码 0，`Test Files 7 passed (7)`、`Tests 178 passed (178)`、`Duration 6.77s`。`git diff --check` 通过。

边界：本轮只修复死亡/复活动作泄漏，不修改怪物寻路、击退或昏迷玩法；“昏迷残余 AI 速度”仅作为未实施候选，不在本轮声称已复现或修复。

负责人复核：已检查两个死亡分支的动作返回边界与真实结算调用，确认没有移动状态计时器、冷却或复活时机，也没有改动存活分支；独立最终定向验证见下文，10 文件、217 用例通过，类型检查通过，`git diff --check` 通过。本轮本地提交信息为 `fix(模拟): 丢弃死亡子步旧状态跳保证满血复活`。

## 最终验证与交付

实际派出且串行完成三个子任务：`/root/round1_player_lifecycle` → 负责人复核/验证/提交 → `/root/round2_cast_start` → 负责人复核/验证/提交 → `/root/round3_respawn_actions` → 负责人复核/验证/提交。没有第四个子任务，子任务均未提交。

三轮均为真实产品缺陷修复，不是红/绿/重构阶段拆分；新增测试共 9 条，其中 6 条修复前真实失败回归、3 条原行为对照。每轮真实红均有 2 条失败，具体输出摘要见对应轮次。

负责人最终验证（修复完整状态下真实执行）：

```text
npx vitest run --maxWorkers=1 tests/simulationIteration.test.ts tests/sim.player.test.ts tests/sim.respawn.test.ts tests/sim.move.test.ts tests/sim.mob.test.ts tests/reconciler.test.ts tests/rangeSlack.test.ts tests/server.skills.test.ts tests/status.test.ts tests/eliteSlam.test.ts
Test Files  10 passed (10)
     Tests  217 passed (217)
Duration 176.96s
exit 0

npm run typecheck
> tsc --noEmit
exit 0

git diff --check
exit 0
```

本地提交：第 1 轮 `6099aa96dec2dbe58b52299e00f981be5c21441f`；第 2 轮 `91804532cc0c2e059fec92916343a5afa6ad342a`；第 3 轮以 `fix(模拟): 丢弃死亡子步旧状态跳保证满血复活` 提交，SHA 随协调会话完成回报提供（避免本提交内循环引用自身 SHA）。

变更文件仅 `shared/sim.ts`、`tests/simulationIteration.test.ts`、`docs/iterations/2026-11-06/subtask-14.md`。保持服务端/客户端共用确定性算法；没有新增依赖、公共签名、response ID、数据库字段或结构变化，没有修改官方数值或地形。

验证边界与遗留：按任务要求未跑全量，留协调会话做集中全量集成验证；未执行浏览器/真实客户端 e2e。怪物昏迷与残余 AI 速度交互属于未实施、未回归验证的候选，不声称已经确认或修复；原有击退、巡逻和直线追击玩法保持现状。三轮已确定的修复没有遗留失败检查。
