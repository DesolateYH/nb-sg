# 13 世界循环与刷怪：三轮自我迭代

- 工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iterate-13-20261106`
- 分支：`DesolateYH/iterate-13-20261106`
- 初始状态：`git status --porcelain=v1 --untracked-files=all` 无输出。
- 已读：本 worktree 的 `CLAUDE.md`、`docs/iterations/2026-11-06/plan.md` 及用户本次文件所有权/DDD/参数规范。
- 依赖：初始没有 `node_modules`，按授权软链至 `/Users/ws.qiu/orca/projects/nb-sg/node_modules`；不升级依赖。
- 产品代码所有权：仅 `server/loop.ts`、`server/spawner.ts`；新增独立测试；不改共享类型/测试基建/其他任务文件。

## 执行计划

明确按用户无人值守授权执行，不访问远端、不切分支、不部署；三个原生子任务串行执行，子任务不提交。每轮先审计调用链，选择真实可复现且低风险的世界生命周期问题，先跑红、最小修复、定向跑绿；候选已正确时如实记录为审计/测试强化。负责人逐轮检查差异、复跑相关测试并提交；后轮同时复核前轮。三轮结束运行自己的定向测试、`npm run typecheck` 和 `git diff --check`，不跑全量。

## 第 1 轮

- 子任务：原生 `round1`，独立审计与修复，未提交；父任务负责复核提交。
- 结论：产品缺陷修复，怪物在子步击杀当前目标后，剩余子步重新选择活着的目标。
- 调用依据：`runTick → stepMobs → nearestPlayer/stepMob → resolveMobAttack`；`resolveMobAttack` 能在第一个子步将玩家置为 `dead=true`，但 `stepMobs` 原来在子步循环外缓存该玩家的坐标。后两步继续将尸体坐标传给 AI，使仍在感知范围内的活人无法被及时追击。
- 真实场景：两个无输入在线玩家，甲只有 1 HP 且与竹叶青重叠，乙在其东侧 100px；tick 第一子步杀死甲，剩余子步应开始向乙移动。回归同时确认甲已死、乙仍活，防止断言落在其他场景上。
- 红：`npx vitest run --maxWorkers=1 tests/worldIteration.test.ts`，退出码 1；1 文件、1 用例失败，断言 `expected 2400 to be greater than 2400`，证明怪仍停在尸体原地。
- 最小修复：`server/loop.ts` 将 `nearestPlayer` 调用放到各子步内。目标选择继续由世界循环编排，移动与感知规则仍调用原有 `stepMob`，不改数值、地形、共享模拟或接口签名。
- 绿：`npx vitest run --maxWorkers=1 tests/worldIteration.test.ts tests/sim.mob.test.ts tests/server.combat.test.ts`，退出码 0；`Test Files 3 passed (3)`、`Tests 42 passed (42)`。
- 父任务评审后补充边界：怪在第一个子步杀死最后一个活人，后两子步恢复巡逻（断言相位和位置推进），覆盖不存在替代目标的分支；相同绿命令复跑退出码 0，最终 `Test Files 3 passed (3)`、`Tests 43 passed (43)`，新测试文件共 2 用例。
- 文件：`server/loop.ts`、新增 `tests/worldIteration.test.ts`、本日志。
- 风险：选目标从每 tick 一次改为每子步一次，距离扫描次数最多增加到原来的 3 倍；房间玩家数受现有容量约束，未改 AI 感知或攻击范围。后轮可复核旧状态在复活同一子步产生的 `statusTick` 是否被结算到新生命，尚未实测，不计入本轮修复。

- 负责人复核：逐行检查最小差异和两个真实状态场景；复跑同一三文件命令，退出码 0，3 文件、43 用例通过（4.28s）。`git diff --check` 通过后本地提交本轮。

## 第 2 轮

待第 1 轮提交后执行。

## 第 3 轮

待第 2 轮提交后执行。

## 最终验证与交付

待三轮结束后填写。
