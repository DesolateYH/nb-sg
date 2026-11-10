# W1-T2 世界循环与房间

基线分支：`iterate/2026-11-06-20x3`。工作区：`/Users/ws.qiu/orca/workspaces/nb-sg/iter-20261110-w1`。
文件所有权：`server/loop.ts`、`server/spawner.ts`、`server/room.ts`、`shared/party.ts`、
`shared/duel.ts`、`shared/waystation.ts`，以及本任务测试。

依赖：`node_modules` 已软链到 `/Users/ws.qiu/orca/projects/nb-sg/node_modules`，未升级依赖。

---

## 第 1 轮：切磋收场把被打死的人也「还原」回满血

**审计与调用依据**

`server/room.ts` 的 `Room.endDuel` 对双方都执行
`p.hp = Math.min(state.hp0, p.maxHp)`，注释的意图是「把双方的血还原到开打那一刻」。
但 `tickDuels`（`server/combatResolve.ts`）在 `me.dead || foe.dead` 时也会调
`endDuel`：切磋里被怪打死的人是**死亡状态**，这一行把它的血改回开打那一刻的正数，
而 `dead` 仍为 true。于是快照里出现 `dead=true, hp>0`——客户端画出一具满血的尸体，
而这条正血会一直挂到 3 秒后复活（复活那条路自己会回满，见 `shared/sim.ts` 的死亡分支）。

**回归（先红）**

`tests/worldRoomIteration.test.ts` 增加一条：开打后把乙的血置 0、`dead=true`、
`respawn=3`，跑 `tickDuels`，断言切磋收场且乙仍是 0 血。

- 红：`npx vitest run --maxWorkers=1 tests/worldRoomIteration.test.ts`
  → 退出 1，`1 failed (1)`，实际 `b.hp` 被还原成 160。

**最小修复**

`endDuel` 的血还原加上 `!p.dead`：已经死了的不还原，死亡期间的死亡状态与血量
由复活流程自己管。状态清理（清掉切磋里挂上的有害状态）对活人死人照旧，
因为死人复活时本来就会清空状态。

- 绿：`npx vitest run --maxWorkers=1 tests/worldRoomIteration.test.ts tests/duel.test.ts tests/socialDuelEndIteration.test.ts tests/socialIteration.test.ts tests/party.test.ts`
  → 退出 0，`5 passed (5)`、`65 passed (65)`。

**改动文件**：`server/room.ts`、`tests/worldRoomIteration.test.ts`

---

## 第 2 轮：最近的人背包满时，自动拾取不再放弃

**审计与调用依据**

`server/loop.ts` 的 `autoPickup` 对每个有主掉落只挑**一个**最近的候选
（`best`），然后 `if (grabDrop(room, best, d) !== 'ok') continue`。
最近的候选背包满时 `grabDrop` 返回 `'full`，这一 drop 就此跳过——**后面还有空间的
队友永远不会被试**。于是东西一直躺在地上，直到 40 秒后 `expireDrops` 把它清掉。
函数注释只说「背包满的那次一声不响：它下个 tick 还会重试」，没有说「只试最近的那一个」；
而队伍里任何成员把东西收走都算这支队伍拿到，让下一个人收走严格优于让它烂掉。

**回归（先红）**

`tests/worldRoomIteration.test.ts` 增加三条：
1. 最近的队友满包、远处队友有空间 → 东西应被远处队友收走（红）；
2. 最近的队友有空间 → 仍由他拿（控制组）；
3. 所有队友都满 → 东西留在地上，不凭空消失（控制组）。

- 红：`npx vitest run --maxWorkers=1 tests/worldRoomIteration.test.ts`
  → 退出 1，`1 failed | 3 passed (4)`，第 1 条实际 `room.drops.has(dropId) === true`
  （东西留在地上）。

**最小修复**

`autoPickup` 把候选按（距离，id）排序后**依次试**，`grabDrop` 返回 `'full'` 就轮到
下一个候选，成功才 `break`。并列仍取 id 字典序小的，控制组行为不变。

- 绿：`npx vitest run --maxWorkers=1 tests/worldRoomIteration.test.ts tests/server.drops.test.ts tests/worldIteration.test.ts`
  → 退出 0，`3 passed (3)`、`55 passed (55)`。

**改动文件**：`server/loop.ts`、`tests/worldRoomIteration.test.ts`

---

