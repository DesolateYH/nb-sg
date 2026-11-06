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

- 第 1 轮本地提交：`f20f33226b85ff9053b5430123acb269f1f865cc`。

## 第 2 轮

- 子任务：原生 `round2`，独立审计与修复，未提交；父任务负责复核提交。
- 前轮审查：复核 `f20f33226b85ff9053b5430123acb269f1f865cc` 的逐子步选目标差异与两个真实击杀场景，未发现阻塞问题；本轮定向验证继续覆盖这两个场景。
- 结论：产品缺陷修复，玩家与怪物复活的子步不再结算死亡期间生成的旧状态动作。
- 调用依据：`runTick → applyInputs/stepMobs → stepPlayer/stepMob → tickStatuses → applyPlayerStatusTick/applyMobStatusTick`。模拟先生成状态跳，再进入死亡分支递减复活倒计时；同一子步复活时会把 `dead` 改为 `false`、清空状态并回满血，但此前生成的状态动作仍返回世界循环。结算端仅检查结算时的 `dead`，于是旧中毒伤到新生命，怪物的旧追魂还会经 `hurtMob` 将刚清空的 `lastHitBy` 写回空串。
- 真实边界：无输入的 `runTick` 中，实体已经死亡，复活倒计时与旧 DoT 下一跳都在本子步到期；回归同时检查复活、满血、状态清空，怪物还检查归属清空与无掉落。另保留正常活体的玩家中毒/再生、怪物追魂，以及活体先被 DoT 杀死后同子步攻击无效的控制场景，防止修复吞掉合法状态结算。
- 红：`npx vitest run --maxWorkers=1 tests/worldIteration.test.ts`，退出码 1；`Test Files 1 failed (1)`、`Tests 2 failed | 6 passed (8)`。玩家断言满血 120，实得 117；怪物断言 `lastHitBy` 为 `null`，实得空串，均为预期业务断言失败，非测试环境错误。
- 最小修复：`server/loop.ts` 在玩家和怪物的每个子步开始时捕获 `wasDead`，照常调用既有模拟推进死亡/复活，仅丢弃该死亡子步返回的旧动作；后续存活子步与本来活着的实体照常结算。领域状态和复活规则继续使用已有实现，不改共享模拟、状态目录、数值或签名。
- 绿：`npx vitest run --maxWorkers=1 tests/worldIteration.test.ts tests/sim.respawn.test.ts tests/sim.mob.test.ts tests/server.combat.test.ts tests/server.cast.test.ts tests/status.test.ts`，退出码 0；`Test Files 6 passed (6)`、`Tests 102 passed (102)`，耗时 3.76s；独立世界循环测试由 2 例增至 8 例。
- 差异检查：`git diff --check` 无输出、退出码 0。
- 文件：`server/loop.ts`、`tests/worldIteration.test.ts`、本日志。
- 风险与边界：只改变子步开始时已经死亡的实体所返回动作的结算，现有模拟在此分支仅返回旧状态跳；若以后模拟新增需要结算的复活动作，应重新审查该边界。正常活体状态、致死 DoT 和前轮目标生命周期均已定向覆盖；不以此代替协调会话的全量验证。

- 第 2 轮负责人复核：检查模拟复活与动作结算的边界，未改领域模拟规则，确认正常活体状态结算与致死后出招的守卫仍有覆盖；复跑上述六文件命令，退出码 0，6 文件、102 用例通过（8.54s），`git diff --check` 通过，随后本地提交。

- 第 2 轮本地提交：`4afee219c69844bc62be140dfe9be77daaa6fb9f`。

## 第 3 轮

- 子任务：原生 `round3`，独立审计与场景测试强化，未提交；父任务负责最终复核提交。
- 结论：**审计/测试强化，未修复产品代码**。本轮 6 个新增场景首次运行全部通过，未发现需要修改世界推进/刷怪产品代码的安全缺陷，不制造失败来凑修复。
- 前轮审查：独立检查 `f20f33226b85ff9053b5430123acb269f1f865cc`、`4afee219c69844bc62be140dfe9be77daaa6fb9f` 的差异和 `stepPlayer/stepMob`、状态伤害结算调用链，未发现阻塞问题。`wasDead` 只拦截死亡分支已经生成的旧动作，模拟与输入消费仍执行；本轮额外确认跨 tick 复活后剩余存活子步能恢复巡逻。前两轮 8 个场景继续通过。
- 调用依据：`server/index.ts` 在初始化时调用 `spawnAllMobs`，随后无条件按 `TICK_DT` 定时调用 `runTick`；`nextInput` 空队列返回 `cmd:null` 且保留最后确认序号，`stepPlayer` 继续沿 `path` 前进。`runTick` 在没有客户端时仍调用 `stepMobs`、`tickGatherNodes` 和 `expireDrops`，并在自动拾取之前清除到期掉落；快照取的是推进后的世界状态。
- 刷怪审计：运行时 `spawnAllMobs` 仅在服务启动初始化处调用，每个刷怪点由 `newMob` 创建独立状态；复活由现有 `stepMob` 推进，无需重新初始化全房怪物。`rollDrops` 继续在 `killMob` 里按现有表结算，未改官方数值、概率或明确玩法。
- 新增 6 个真实 `runTick` 场景：单次移动命令耗尽后空输入仍走到目的地、所有快照的 `ackSeq` 不虚增；空房掉落寿命按 tick 递减并从世界快照消失；空房采集 CD 到期后从冷却快照消失；实际 `spawnAllMobs` 生成的怪跨 tick 复活并继续剩余子步，保持实体和数量；有主掉落恰在本 tick 到期时不被自动拾取，以及仍有效时只拾取一次的控制场景。
- 红/绿说明：没有产品缺陷红灯；新增场景首次即绿。`npx vitest run --maxWorkers=1 tests/worldIteration.test.ts`，退出码 0，`Test Files 1 passed (1)`、`Tests 14 passed (14)`，耗时 2.17s；本文件由 8 例增至 14 例。
- 关联验证：`npx vitest run --maxWorkers=1 tests/worldIteration.test.ts tests/server.drops.test.ts tests/gather.test.ts tests/sim.mob.test.ts tests/elite.test.ts`，退出码 0，`Test Files 5 passed (5)`、`Tests 119 passed (119)`，耗时 14.71s。
- 差异检查：`git diff --check` 无输出、退出码 0；`git diff -- server/loop.ts server/spawner.ts` 无输出，确认本轮没有修改产品代码。
- 文件：仅扩展 `tests/worldIteration.test.ts` 并更新本日志；保留负责人已追加的提交 SHA 与复核记录。
- 风险与边界：本轮是确定性世界循环场景验证，不覆盖真实 WebSocket/系统定时器调度，也不替代协调会话全量验证；前轮目标扫描次数与未来新增复活动作的边界仍按各轮记录保留。

## 最终验证与交付

- 3 个原生子任务 `/root/round1` → `/root/round2` → `/root/round3` 已严格串行完成，各轮执行期间没有其他子任务运行；子任务均未提交，负责人逐轮审查、运行验证并本地提交。第 2 轮独立复核第 1 轮，第 3 轮独立复核前两轮，均未发现阻塞问题。
- 实际交付：2 轮产品缺陷修复 + 1 轮审计/测试强化；新增 `tests/worldIteration.test.ts` 共 14 个用例（2 + 6 + 6）。没有新增/修改生产方法签名，没有修改资源 ID 接口、数据库、数值表、地形、其他任务文件或依赖版本；`server/spawner.ts` 只读审计。
- 负责人最终定向验证（当前三轮工作区，退出码 0）：

```sh
npx vitest run --maxWorkers=1 tests/worldIteration.test.ts tests/sim.mob.test.ts tests/sim.respawn.test.ts tests/server.combat.test.ts tests/server.cast.test.ts tests/server.drops.test.ts tests/server.skills.test.ts tests/status.test.ts tests/eliteSlam.test.ts tests/elite.test.ts tests/aoi.test.ts tests/gather.test.ts tests/regen.test.ts
```

```text
Test Files  13 passed (13)
     Tests  279 passed (279)
  Start at  18:25:58
  Duration  12.67s
```

- `npm run typecheck`：退出码 0，实际输出 `> nb-sg@1.0.0 typecheck` / `> tsc --noEmit`，无错误。
- `git diff --check` 与 `git diff 9971457 --check`：均无输出、退出码 0，覆盖未提交变更及本任务全部差异；文档整理后提交前再次检查。
- 负责人最终审查：本轮新增的快照断言只读取当时的原始值，覆盖一次输入消费后持续移动、无客户端时自然时钟推进、到期顺序与恰好一次拾取；产品差异仍限于前两轮的应用编排，正常状态规则继续由已有共享模拟/战斗结算实现。
- 变更文件：`server/loop.ts`、`tests/worldIteration.test.ts`、`docs/iterations/2026-11-06/subtask-13.md`。环境项：按授权创建忽略的 `node_modules` 软链，不进入提交。
- 本地提交：第 1 轮 `f20f33226b85ff9053b5430123acb269f1f865cc`；第 2 轮 `4afee219c69844bc62be140dfe9be77daaa6fb9f`；第 3 轮为本日志与最终测试所在提交 `test(世界循环): 锁定无输入与空房间的生命周期推进`（完整 SHA 随完成回报提供）。
- 遗留边界：未跑全量（由协调会话集中验证），未验证真实网络/系统定时器调度，未做性能基准；逐子步选目标的距离扫描最多增至每 tick 3 次，未来模拟若增加需要结算的复活动作需复核 `wasDead` 边界。无已知的本分支类型回归或本任务阻塞项；没有远端访问、推送、部署或生产操作。

## 协调会话集成复核

任务14也在共享模拟层修复了死亡子步旧状态跳。两者合入后，保留 `stepPlayer/stepMob` 对死亡入口返回空动作的领域规则，移除本任务应用层的两处重复 `wasDead` 过滤；每子步重新选择活目标的修复和全部回归测试保留。独立只读审查验证等价，协调会话真实运行11文件161用例通过，覆盖世界循环、模拟、切磋、弹丸和阵法。此重叠不计作两个独立缺陷。
