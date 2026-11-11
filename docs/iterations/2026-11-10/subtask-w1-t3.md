# W1-T3 战斗结算与运动模拟

基线分支：`iterate/2026-11-06-20x3`。工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iter-20261110-w1`。
文件所有权：`server/combatResolve.ts`、`shared/combat.ts`、`shared/proj.ts`、`shared/aim.ts`、
`shared/sim.ts`、`shared/status.ts`、`shared/regen.ts`，以及本任务测试。

依赖：`node_modules` 已软链到 `/Users/ws.qiu/orca/projects/nb-sg/node_modules`，未升级依赖。

---

## 第 1 轮：锁定型技能出招时朝向不转向目标

**审计与调用依据**

W3-T1 在渲染层发现：技能弹丸的出膛闪光与风味层沿 `fx.facing` 绘制
（`client/render/Effects.ts` 的 `projectileFx` / `targetedFx` / `classFlourish`），
而 `shared/sim.ts` 的 `applyCommand` cast 分支只对**带落点**的招式更新 `p.facing`。
`targeted` / `projectile` 两类锁定招的客户端命令不带落点（`GameScene.pressSlot`
只对 ground_aoe / line_aoe / arrow_field / trap_field 进指示器），
于是朝反方向按技能时，出膛闪光与刀光画在背后，而弹丸实际是朝锁定目标飞的。

**回归（先红）**

`tests/sim.player.test.ts` 增加两条：玩家朝正西、目标在正东 50px（射程内，
不触发追击），压住 `attackCd` 让自动普攻不抢朝向，分别放阴阳士 slot 0
（projectile）与剑侍 slot 0（targeted），断言 `p.facing` 转向正东。

- 红：`npx vitest run --maxWorkers=1 tests/sim.player.test.ts`
  → 退出 1，`2 failed | 28 passed (30)`，两条实际 `p.facing` 仍是 `Math.PI`。

**最小修复**

`applyCommand` 的 cast 分支在落点朝向之后补一条：`lockRangeOf(move.spec) !== null`
且 `p.targetId` 与 `ctx.targetPos` 有效时，朝向取 `atan2(targetPos - p)`。
带落点的锁定招也以目标为准（落点对弹道/判定是冗余输入）。不改签名、不改数值。

- 绿：`npx vitest run --maxWorkers=1 tests/sim.player.test.ts tests/simulationIteration.test.ts tests/server.cast.test.ts tests/server.skills.test.ts tests/reconciler.test.ts tests/rangeSlack.test.ts tests/sim.move.test.ts tests/sim.mob.test.ts`
  → 退出 0，`8 passed (8)`、`189 passed (189)`。

**改动文件**：`shared/sim.ts`、`tests/sim.player.test.ts`

---

## 第 2 轮：昏迷时还摆跑步姿势

**审计与调用依据**

`stepPlayer` 的 anim 收尾用 `p.path.length > 0` 判断跑动。昏迷（`actionBlockedOf`）
时 `canAct` 为假、`advance` 被跳过、`vx/vy` 清零，但**路径不清除**（结束后还要接着走），
于是 `path.length > 0` 仍成立，anim 被设成 `run`：人站在原地摆跑步姿势。
移速归零（moveMul = 0）与被障碍顶住（settle 推回）也是同一条路径。
现有 `sim.move.test.ts` 的昏迷用例起手没有路径，所以没抓到。

**回归（先红）**

`tests/sim.move.test.ts` 增加一条：先 moveTo 起一段路径并走一步（anim = run），
再上昏迷，断言 `vx === 0`、位置不变、`anim` 不是 `run`。

- 红：`npx vitest run --maxWorkers=1 tests/sim.move.test.ts`
  → 退出 1，`1 failed | 16 passed (17)`，实际 `anim` 仍是 `run`。

**最小修复**

anim 收尾改用**实际位移**（`Math.hypot(p.vx, p.vy) > 0.001`）判断跑动，
不再看 `path` 是否非空。位移为 0 时回到 `idle`（受 `attackCd` 条件约束）。
不改签名、不改数值。

- 绿：`npx vitest run --maxWorkers=1 tests/sim.move.test.ts tests/sim.player.test.ts tests/sim.mob.test.ts tests/sim.respawn.test.ts tests/sim.pathfind.test.ts tests/simulationIteration.test.ts tests/server.cast.test.ts tests/server.skills.test.ts tests/reconciler.test.ts tests/rangeSlack.test.ts`
  → 退出 0，`10 passed (10)`、`212 passed (212)`。

**改动文件**：`shared/sim.ts`、`tests/sim.move.test.ts`

---

## 第 3 轮：怪物昏迷/击退结束后还摆跑步姿势

**审计与调用依据**

`stepMob` 的硬直分支（`hitstop > 0 || actionBlockedOf`）只推速度、不写 `m.anim`。
追击中的怪（anim = run）被眩晕后，速度在摩擦中衰减到 0，anim 却一直停在 `run`：
一只站在原地的怪摆着跑步姿势。击退硬直也有同样的问题（速度归零后仍跑）。
现有 `sim.mob.test.ts` 的昏迷用例起手 anim 是 idle，所以没抓到。

**回归（先红）**

`tests/sim.mob.test.ts` 增加一条：先追一步（anim = run），再上昏迷，
跑 40 步让速度衰减到 0，断言 `vx/vy === 0` 且 `anim` 不是 `run`。

- 红：`npx vitest run --maxWorkers=1 tests/sim.mob.test.ts`
  → 退出 1，`1 failed | 33 passed (34)`，实际 `anim` 仍是 `run`。

**最小修复**

硬直分支按当前速度写 anim：`speed >= 5`（未被清零）保持 `run`，否则 `idle`。
不改击退摩擦、不改昏迷规则、不改签名。

- 绿：`npx vitest run --maxWorkers=1 tests/sim.mob.test.ts tests/eliteSlam.test.ts tests/sim.player.test.ts tests/sim.move.test.ts tests/simulationIteration.test.ts`
  → 退出 0，`5 passed (5)`、`105 passed (105)`。

**改动文件**：`shared/sim.ts`、`tests/sim.mob.test.ts`

---

## 第 4 轮：怪物身上的再生跳被静默丢掉

**审计与调用依据**

`server/combatResolve.ts` 的 `applyMobStatusTick` 注释写着「本轮没有给怪上再生的
招式，但按 effect 分派而不是假定只有 dot」，代码却只有 `if (t.effect === 'dot')`
一条分支：怪身上任何 `regen` 跳都会被静默丢弃。状态系统是通用的（玩家那侧
`applyPlayerStatusTick` 两种 effect 都处理），怪这侧漏一条分支，下次谁给怪挂再生
（比如未来的回血怪或场地效果）就会踩空。

**回归（先红）**

`tests/server.skills.test.ts` 增加一条：把怪的血压到上限 −10，直接喂一颗
`{effect:'regen', amount:5}` 的跳，断言血回到上限 −5。

- 红：`npx vitest run --maxWorkers=1 tests/server.skills.test.ts`
  → 退出 1，`1 failed | 59 passed (60)`，实际 `m.hp` 仍是 9989（没回血）。

**最小修复**

`applyMobStatusTick` 补上 regen 分支：回血封顶 `maxHp`，并发一条与玩家同形的
`heal` 事件（客户端的 `heal` 事件不区分 targetKind，一样画绿色飘字）。
dot 分支改成提前 return，不改伤害、不改签名、不改数值。

- 绿：`npx vitest run --maxWorkers=1 tests/server.skills.test.ts tests/regen.test.ts tests/status.test.ts tests/combatIteration.test.ts tests/combatIterationDuel.test.ts`
  → 退出 0，`5 passed (5)`、`144 passed (144)`。

**改动文件**：`server/combatResolve.ts`、`tests/server.skills.test.ts`

---

## 第 5 轮：群体瞬回替切磋对手回血

**审计与调用依据**

`applyAllyArea`（`ally_area`，官方天降甘霖的原型）遍历范围内**所有**玩家回血，
没有排除切磋对手。对照同文件的 `applyDispel`：太极清灵术清毒时明确排除了切磋对手
（`f008bbd` 修的就是那条），因为「切磋对手是敌人不是己方」。群体瞬回是同一条判据：
切磋里给对手回血等于白送一瓶药。

`ally_area` 当前没有招式在用（官方天降甘霖未实现，`skillInfo.test.ts` 钉着这一点），
所以这是**防御性修复**：把结算表面补齐，下次有人加这一招时不会踩空。

**回归（先红）**

`tests/server.skills.test.ts` 增加两条：切磋中放 `ally_area`，断言对手不回血；
非切磋时范围内多个己方都回血（对照）。为此把 `applyAllyArea` 从私有改成导出
（与其它结算入口 `applyAllyHeal` / `applyDispel` 一致），不改签名。

- 红：`npx vitest run --maxWorkers=1 tests/server.skills.test.ts`
  → 退出 1，`1 failed | 61 passed (62)`，实际对手 `b.hp` 从 10 被抬到 41。

**最小修复**

`applyAllyArea` 开头取 `duelFoe(room, p)?.id`，循环里跳过对手，与 `applyDispel`
逐字同形。不改回血量、不改半径、不改事件、不改签名。

- 绿：`npx vitest run --maxWorkers=1 tests/server.skills.test.ts tests/combatIterationDuel.test.ts tests/combatIterationFields.test.ts tests/regen.test.ts`
  → 退出 0，`4 passed (4)`、`99 passed (99)`。

**改动文件**：`server/combatResolve.ts`（含 `applyAllyArea` 导出）、`tests/server.skills.test.ts`

---

## 汇总

### 5 轮执行情况

| 轮次 | 结果 | 产品代码 | 本地 commit |
| --- | --- | --- | --- |
| 1 | 修复：锁定型技能出招时朝向转向目标 | `shared/sim.ts` | `9497b8a` |
| 2 | 修复：昏迷/移速归零时不再摆跑步姿势 | `shared/sim.ts` | `0c078ae` |
| 3 | 修复：怪物硬直速度归零后不再摆跑步姿势 | `shared/sim.ts` | `ba81184` |
| 4 | 修复：怪物身上的再生跳不再被静默丢掉 | `server/combatResolve.ts` | `5588187` |
| 5 | 修复（防御）：群体瞬回不再替切磋对手回血 | `server/combatResolve.ts` | `855ed96` |

5 轮都含产品代码修复，每轮都有真实红→绿；其中第 4、5 轮是 latent/防御性
（当前没有生产路径触发），已如实标注。

### 变更文件

产品代码：
- `shared/sim.ts`（cast 朝向、玩家 anim、怪物硬直 anim）
- `server/combatResolve.ts`（`applyMobStatusTick` regen 分支、`applyAllyArea` 导出 + 切磋对手排除）

测试：
- `tests/sim.player.test.ts`（+2 条朝向回归）
- `tests/sim.move.test.ts`（+1 条昏迷 anim 回归）
- `tests/sim.mob.test.ts`（+1 条昏迷 anim 回归）
- `tests/server.skills.test.ts`（+1 条再生回归、+2 条 ally_area 回归）

文档：
- `docs/iterations/2026-11-10/subtask-w1-t3.md`（本日志）

### 最终验证

- 定向测试：`npx vitest run --maxWorkers=1 tests/sim.player.test.ts tests/sim.move.test.ts tests/sim.mob.test.ts tests/sim.respawn.test.ts tests/sim.pathfind.test.ts tests/simulationIteration.test.ts tests/server.skills.test.ts tests/server.cast.test.ts tests/server.combat.test.ts tests/combatIteration.test.ts tests/combatIterationDuel.test.ts tests/combatIterationFields.test.ts tests/status.test.ts tests/regen.test.ts tests/rangeSlack.test.ts tests/eliteSlam.test.ts tests/aim.test.ts tests/combat.test.ts tests/projKinds.test.ts tests/lockTarget.test.ts tests/reconciler.test.ts tests/moves.test.ts tests/classesSkillSlots.test.ts tests/duel.test.ts tests/worldRoomIteration.test.ts tests/buildSelf.test.ts`
  → 退出 0，`26 passed (26)`、`463 passed (463)`。
- `npm run typecheck` → 退出 0。
- `git diff --check` → 无输出。
- 工作区干净，5 笔提交都在本 worktree 本地。

### 遗留风险

- **`ally_area` 仍是死代码**：本轮补了它的切磋判据，但官方天降甘霖未实现，
  调用点要走 `resolvePlayerAction` 的 `ally_area` 分支，目前没有招式进得去。
- **`applyMobStatusTick` 的 regen 分支没有生产触发**：现有招式/怪物都不挂再生，
  本轮只是让状态系统在怪身上完整。
- **`shared/sim.ts` 的锁定/开火判定对切磋对手用 `MOB_R`**：`stepPlayer` 的追击
  reach 与开火 `inRange` 一律用 `MOB_R` 当目标半径，而结算端 `applyTargeted`
  对对手用 `PLAYER_R`，边界上有 2px 窗口。修它要给 `StepCtx` 加目标半径字段，
  会牵动 `client/net/Reconciler.ts`（W2-T2 所有权），本轮未越界。
- **`shared/combat.ts` 的 `inLine` 文档注释错位**：那段「前方线形判定」的说明
  现在挂在 `lockRangeOf` 头上，`inLine` 本身没有注释。纯文档问题，未改。
- **`endDuel` / `applyDispel` 读 `STATUSES[s.id].harmful` 不防未知 id**：
  当前所有路径只会写入已知 id（`applyStatus` 拦过），安全；若有未来路径注入
  未知 id 会抛错。`endDuel` 在 W1-T2 所有权，未越界。
- 全量测试、构建与真实浏览器验证由协调会话集中执行；本轮只跑定向用例。
