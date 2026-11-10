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
