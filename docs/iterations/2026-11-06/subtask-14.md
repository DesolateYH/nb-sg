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

待执行。

## 最终验证与交付

待执行。
