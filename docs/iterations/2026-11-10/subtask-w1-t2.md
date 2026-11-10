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

