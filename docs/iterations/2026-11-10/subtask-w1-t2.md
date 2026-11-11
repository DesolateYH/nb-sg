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

## 第 3 轮：断线玩家留下的阵法与在途弹丸

**审计与调用依据**

`Room.removePlayer` 会结束切磋、退队、收邀请、收档，但**不碰 `room.fields` 与
`room.projectiles`**。人已经从 `players` 里删掉了，他放的箭阵还会继续按 interval
攻击范围内的怪（`stepFields`），他射出的弹丸还会继续命中（`stepProjectiles`）。
后果不是「多一个炮台」这么无害：`hurtMob(room, m, f.damage, f.ownerId)` 的归属
`f.ownerId` 已经是一个不存在的 playerId，于是 `grantKillExp` / `countBounty` /
击杀数全都记不到任何人头上，而 `killMob` 仍然掉东西、`ownerId` 写的是那个幽灵
—— 掉出来的东西谁也自动捡不走（`autoPickup` 查不到 owner），40 秒后烂在地上。

这一条正是 Lane7 记的「L6 state-cleanup：离线玩家在途弹丸/阵法仍保留并可命中，
设计未定」。本轮把它定下来：**人走了，他拥有的世界效果一起走**。
（`endDuel` 早就在做同一类清理——收下双方在途对射弹丸。）

**回归（先红）**

`tests/worldRoomIteration.test.ts` 增加两条：
1. 游侠放一座箭阵 → 跑一 tick 证明怪掉血（阵法真的会打）→ `removePlayer`
   → 断言 `fields.size === 0`，再跑一 tick 断言怪不再掉血；
2. 朝射程外的怪射一箭（保证还在飞）→ `removePlayer` → 断言 `projectiles.size === 0`。

- 红：`npx vitest run --maxWorkers=1 tests/worldRoomIteration.test.ts`
  → 退出 1，`2 failed | 4 passed (6)`：第一条 `room.fields.size` 仍为 1、
  第二条 `room.projectiles.size` 仍为 1。

**最小修复**

`removePlayer` 在收档之前，按 `ownerId === id` 收掉这个人的阵法与在途弹丸。
只收「他拥有的」这一侧：别人射向他的弹丸命中不了任何怪（`projectileCanHit`
只认出膛时的 target），自己飞出射程就没了。切磋那条路已经收过的弹丸不受影响
（`endDuel` 先跑，这里只是把非切磋的那部分也收掉）。

- 绿：`npx vitest run --maxWorkers=1 tests/worldRoomIteration.test.ts tests/socialDuelEndIteration.test.ts tests/duel.test.ts tests/server.skills.test.ts tests/serverShutdown.test.ts`
  → 退出 0，`5 passed (5)`、`99 passed (99)`。

**改动文件**：`server/room.ts`、`tests/worldRoomIteration.test.ts`

---

## 第 4 轮：buildSelf 的快照字段与活跃状态共享引用

**审计与调用依据**

`server/loop.ts` 的 `buildSelf` 把 `skillCds` 与 `moveTarget` 拷了一份，却把
`inventory`（数组本身）、`equipped`、`bounty`、`visited`（数组本身）、`stats`
直接塞了进去——它们全是房间里的**活对象**。`tests/buildSelf.test.ts` 已经为
`moveTarget` 钉过「值相等但不是同一个对象」，`shared/domain/player/profile.ts` 的
`profileOf` 与 `shared/sim.ts` 的 `clonePlayer` 也都是每个容器复制一层。
`buildSelf` 是这条规矩上唯一漏掉的地方：任何拿到这份 SelfNet 的调用方
（测试的 `send` 落数组、脚本、将来的调用点）改一下快照，就改到了房间里那个真人。
生产路径目前只是 `JSON.stringify` 完就丢，所以线上观测不到——这是把既有的
「快照不与活跃状态共享引用」不变量补齐，而不是修一个正在发生的故障。

**回归（先红）**

`tests/worldRoomIteration.test.ts` 增加一条：给玩家摆好背包 / 装备 / 悬赏 /
踏勘 / 战绩，取 `buildSelf`，先断言**值一致**，再断言**引用不同**；
然后改快照的这五个字段，断言房间里的真人一点没变。

- 红：`npx vitest run --maxWorkers=1 tests/worldRoomIteration.test.ts`
  → 退出 1，`1 failed | 6 passed (7)`，`self.inventory` 与 `p.inventory`
  是同一个数组（`expected [ Array(1) ] not to be [ Array(1) ]`）。

**最小修复**

`buildSelf` 的五个容器改成拷贝：`inventory.map((s) => ({ ...s }))`、
`{ ...me.equipped }`、`me.bounty ? { ...me.bounty } : null`、`[...me.visited]`、
`{ ...me.stats }`。与 `profileOf` / `clonePlayer` 同写法，不改任何字段与语义。

- 绿：`npx vitest run --maxWorkers=1 tests/worldRoomIteration.test.ts tests/buildSelf.test.ts tests/connection.test.ts tests/server.join.test.ts tests/aoi.test.ts tests/gather.test.ts tests/worldIteration.test.ts tests/server.drops.test.ts`
  → 退出 0，`8 passed (8)`、`162 passed (162)`。

**改动文件**：`server/loop.ts`、`tests/worldRoomIteration.test.ts`

---

## 第 5 轮：世界循环与房间场景回归审计

**标记：审计 / 测试强化，未修复产品代码。**

**审计与调用依据**

前四轮修完之后，把这次审计里逐条确认过、但现有用例没有钉住的行为固化成回归。
候选都来自本任务所有权文件（`server/loop.ts` / `server/room.ts`）里
「实现正确、但没有任何断言盯着」的边界：

1. `autoPickup` 的距离并列取 id 字典序小的那个（`server/loop.ts`）——
   原来只有一条「取最近的」，没有钉住并列时的确定性；而 Map 的插入顺序
   本会随入场顺序变化，东西归谁不该由它决定。
2. `autoPickup` 的距离边界含进来（`PICKUP_RANGE` 整好算够得着）——
   现有用例只测了「超出 50px 不捡」，没有测边界本身。
3. `refillBudgets` 的回充封顶（`MAX_INPUTS_PER_SEC` / `MAX_CMDS_PER_SEC`）
   与 `chatCooldown` 每 tick 递减到 0——坏读数不该把配额顶穿。
4. `runTick` 里锁定切磋对手能直接自动打到他——`duel.test.ts` 与
   `combatIterationDuel.test.ts` 都是直接调 `resolvePlayerAction`，
   没有一条走完整循环验证 `applyInputs` 的「怪 / 切磋对手都解析」那条路。

**结果**

- `tests/worldRoomIteration.test.ts` 增加 4 条用例，全部首次即绿（审计轮不制造失败）。
  其中一条先写成 `chatCooldown` 从 100 一 tick 归 0，跑出来是 99.95 ——
  那是**我自己写错了期望**（`refillBudgets` 每 tick 只减一个 `TICK_DT`），
  产品行为正确，改成 `TICK_DT / 2` 后归 0。这条失败不是产品缺陷，已如实记录。
- `npx vitest run --maxWorkers=1 tests/worldRoomIteration.test.ts`
  → 退出 0，`1 passed (1)`、`11 passed (11)`。
- 关联验证：`npx vitest run --maxWorkers=1 tests/worldRoomIteration.test.ts tests/buildSelf.test.ts tests/worldIteration.test.ts tests/server.drops.test.ts tests/duel.test.ts tests/socialDuelEndIteration.test.ts tests/socialIteration.test.ts tests/party.test.ts tests/aoi.test.ts tests/stats.test.ts tests/achievement.test.ts tests/targetSpots.test.ts tests/gather.test.ts`
  → 退出 0，`13 passed (13)`、`241 passed (241)`。

**改动文件**：`tests/worldRoomIteration.test.ts`

---

## 汇总

### 5 轮执行情况

| 轮次 | 结果 | 产品代码 | 本地 commit |
| --- | --- | --- | --- |
| 1 | 修复：切磋收场把被打死的人也「还原」回满血 | `server/room.ts` | `a770962` |
| 2 | 修复：最近的人满包时自动拾取放弃，东西烂在地上 | `server/loop.ts` | `ddcb511` |
| 3 | 修复：断线玩家的阵法与在途弹丸继续替幽灵打怪 | `server/room.ts` | `f2ed0f6` |
| 4 | 修复（不变量）：`buildSelf` 容器字段与活跃状态共享引用 | `server/loop.ts` | `d99660c` |
| 5 | 审计 / 测试强化，未修复产品代码 | 无 | `3292338` |

4 轮含产品代码修复，1 轮为纯审计 / 测试强化。

### 变更文件

产品代码：
- `server/room.ts`（`endDuel` 血还原、`removePlayer` 阵法/弹丸清理）
- `server/loop.ts`（`autoPickup` 依次试候选、`buildSelf` 容器拷贝）

测试：
- `tests/worldRoomIteration.test.ts`（新增，11 条用例）

文档：
- `docs/iterations/2026-11-10/subtask-w1-t2.md`（本日志）

### 最终验证

- 定向测试：`npx vitest run --maxWorkers=1 tests/worldRoomIteration.test.ts tests/buildSelf.test.ts tests/worldIteration.test.ts tests/server.drops.test.ts tests/duel.test.ts tests/socialDuelEndIteration.test.ts tests/socialIteration.test.ts tests/party.test.ts tests/aoi.test.ts tests/stats.test.ts tests/achievement.test.ts tests/targetSpots.test.ts tests/gather.test.ts tests/elite.test.ts tests/eliteSlam.test.ts tests/server.skills.test.ts tests/server.combat.test.ts tests/sim.mob.test.ts tests/sim.respawn.test.ts tests/serverShutdown.test.ts tests/server.offlineFull.test.ts tests/saveOnDisconnect.test.ts tests/profileRestore.test.ts tests/connection.test.ts tests/server.join.test.ts tests/combatIterationDuel.test.ts tests/combatIterationFields.test.ts`
  → 退出 0，`27 passed (27)`、`495 passed (495)`。
- `npm run typecheck` → 退出 0。
- `git diff --check` → 无输出。
- 工作区干净，5 笔提交都在本 worktree 本地。

### 遗留风险

- **`shared/sim.ts` 技能弹丸 facing 未更新**：W3-T1 发现技能弹丸的出膛闪光沿
  `fx.facing` 画，而 `applyCommand` 的 cast 分支不更新 `p.facing`（朝反方向放技能
  闪光画在背后）。**`shared/sim.ts` 不在本任务所有权内**（属 W1-T3），已回复协调会话
  转交，未越界修改。
- **`rollDrops` 的 `rand` 负数不夹下界**：Lane6 已记为 rejected-but-real。
  `Math.random ∈ [0,1)`，生产不可达，本轮不制造失败。
- **`separateMobs` 不 settle**：推挤可能把怪瞬移出图外或推进障碍，下一 tick 的
  `stepMob` settle 会纠正。私有函数，无回归覆盖。
- **`endDuel` 的状态过滤读 `STATUSES[s.id].harmful`**：当前安全（`applyStatus`
  只挂已知 id），但若将来有别的路径注入未知 id 会抛错；未加防御。
- **`buildSelf` 每 tick 每客户端多分配 5 个小容器**：20 人 × 20Hz = 2000 次/秒
  小数组分配，可忽略。
- 全量测试、构建与真实浏览器验证由协调会话集中执行；本轮只跑定向用例。

