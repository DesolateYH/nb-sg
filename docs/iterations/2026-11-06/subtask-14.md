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

待执行。

## 第 3 轮

待执行。

## 最终验证与交付

待执行。
