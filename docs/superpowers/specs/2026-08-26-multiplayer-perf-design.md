# 多人联机性能 —— 卡顿、瞬移、空挥三个症状

日期：2026-08-26
状态：已实现（见 §9）。**§0 的根因判断被实测推翻了一半，改正记在 §9.1**
前置阅读：`server/loop.ts:310`（runTick 的广播段）、`client/net/Interpolator.ts`、
`shared/sim.ts:211-242`（追击与开火两道闸）

---

## 0. 起点：一次 6-8 人的实测

三个症状，三个**互相独立**的原因。放在一份 spec 里是因为它们共用同一套验收基建，
而不是因为它们同源。

| 症状 | 根因 | 落点 |
|---|---|---|
| 人一多画面就卡 | 每条事件独立广播 + 屏幕外的表现照样建对象 | §2 §4 |
| 远端玩家 / 怪瞬移 | 插值缓冲用**到达时刻**当时间轴 | §3.1 |
| 自己瞬移 | 低帧率下本地预测被饿死，纠偏拽着走 | §3.2 |
| 攻击怪不掉血 | 两端射程判定喂的位置不是同一个时刻的 | §5 |

**目标规模：6-8 人同时在线跑顺。** 不为 20 人满房做架构改造 —— 20 人的那套
（视野裁剪、二进制协议）是另一轮的事，本轮的每一项改动都不会挡住它。

---

## 1. 验收基建：`scripts/perf.mjs`

先做这一项。下面每一节都要靠它证明有效，没有它就只能靠"感觉快了"验收。

照 `scripts/shot.mjs` 的骨架：同进程 `startServer(0, ':memory:')`
+ 7 个机器人 WS 客户端 + 1 个无头 Chromium 当真人（第 8 个玩家）。
机器人的收发照 `scripts/smoke.mjs` 的 `client()` 长出来：60Hz 推 seq、
每 50ms 打包发；行为脚本是"随机选点 `moveTo` + 锁最近的怪普攻"，
落点撒在中心村到内环之间，保证 8 个人一直在打、一直在动。

### 1.1 四个指标，全部外部可观测

**产品代码里不加任何埋点。** 埋点会活得比这次优化长，而它们的唯一用途是这一次。

| 指标 | 怎么拿 | 阈值 |
|---|---|---|
| 服务端实际 tick 频率 | 机器人看快照的 `tick` 字段推进速率 ÷ 墙钟耗时 | ≥ 19.5 Hz |
| 服务端 CPU | 脚本与服务器同进程，`process.cpuUsage()` 前后差 ÷ 墙钟 | 记录，不设闸 |
| 每客户端入站量 | 机器人自己数 `message` 回调的条数与 `data.length` | 记录，不设闸 |
| 浏览器帧时间 | CDP `Runtime.evaluate` 注入一段 rAF 采样器，收 p50/p95/max | p95 ≤ 25 ms |

tick 频率是**唯一能从外部看出"服务端追不上了"的量**：`setInterval` 不补偿，
runTick 一旦超过 50ms，tick 号的推进就会掉到 20Hz 以下。它比 CPU 百分比更直接 ——
CPU 30% 也可能是单个 tick 尖峰打穿了预算。

浏览器帧时间要在**页面里**采，不能靠 CDP 的 `Performance.metrics`：
后者给的是聚合值，看不出 p95。采样器：

```js
// 注入进页面，跑 N 秒后把数组取回来
window.__perf = []
;(function loop(t) { window.__perf.push(t); requestAnimationFrame(loop) })(0)
```

相邻两项作差即帧时间。取回后在 node 侧算分位数。

### 1.2 输出与退出码

一张表，两列（本次 / 阈值），任一项越界退出码非 0。这样它同时是一道回归门，
以后改渲染层可以直接拿它挡。

---

## 2. 服务端：两处 O(人数²) 降成 O(人数)

### 2.1 事件批量化

现在（`server/loop.ts:329-331`）：

```ts
for (const ev of room.events) {
  room.broadcast({ t: 'event', ev })   // broadcast 内部对每个 socket 各 stringify 一次
}
```

一次 8 人混战每 tick 有几十条事件（每一下伤害、每一次出招各一条），
于是 `JSON.stringify` 与 `ws.send` 的次数都是 **事件数 × 人数**。
每秒 20 tick × 40 事件 × 8 人 = 6400 次序列化 + 6400 次 send。

改法两步：

1. 协议里把 `{ t: 'event'; ev: GameEvent }` 换成 `{ t: 'events'; evs: GameEvent[] }`，
   一 tick 一条。**是替换不是新增** —— 留着旧的等于留着这条慢路。
2. `Room.broadcast` 先序列化一次，再把同一个字符串发给每个 socket。
   `ClientCtx` 加 `sendRaw(s: string)`；`send(msg)` 保留给 per-client 消息
   （`welcome`、`snapshot`、`error`）。

序列化次数从"事件数 × 人数"降到 1，send 次数降到"人数"。

`{ t: 'chat' }` 也走 `broadcast`，跟着一起受益，不用单独改。

### 2.2 快照的共享部分每 tick 只算一次

`buildSnapshot(room, clientId)`（`server/loop.ts:275`）里这五行对每个客户端各跑一遍：

```ts
players: [...room.players.values()].map(playerNet),
mobs: [...room.mobs.values()].map(mobNet),
drops: ..., projectiles: ..., fields: ...,
```

8 人时是 64 个 `playerNet` 对象 + 80 个 `mobNet` 对象每 tick，而其中 7/8 是重复劳动。

拆成两个函数：

- `buildWorld(room)` → `{ tick, players, mobs, drops, projectiles, fields }`，每 tick 一次
- `buildSelf(room, clientId)` → `SelfNet`，每客户端一次

`runTick` 里 `const world = buildWorld(room)`，再对每个客户端
`c.send({ t: 'snapshot', ...world, ackSeq: c.lastAckSeq, self: buildSelf(room, id) })`。

**协议不变，客户端不用改。** `buildSnapshot` 保留为这两个的组合，
因为 `tests/` 与 `scripts/` 里有调用点。

### 2.3 明确不做：视野裁剪

6-8 人 + 10 只怪，快照里一共不到 20 个实体，裁掉屏幕外的省不了多少字节。
而小地图（`client/scenes/GameScene.ts:1074-1082`）要画全图的人、怪、掉落 ——
裁了它就瞎。20 人满房那一轮再算这笔账。

---

## 3. 瞬移：两个独立原因

### 3.1 远端瞬移 —— 插值时间轴换成服务器 tick

`GameScene.ts:424`：

```ts
this.interp.push(performance.now(), m.players.filter(...))
```

用**到达时刻**当时间轴。主线程一卡（GC、一次长帧、一大批 Text 创建），
积压的几条 WS 消息会在同一个宏任务里连续派发，`performance.now()` 几乎相同 ——
于是三帧 150ms 的运动被压进 1ms 的时间轴，插值算出来的速度爆掉，画面上就是瞬移。

快照里本来就带 `tick`，它是**均匀的**：tick 号差 1 就是 50ms，与到达时刻无关。

改法：

1. `Interpolator.push` 的时间戳改为 `tick * TICK_DT * 1000`。
2. 采样时钟跟着换到同一条时间轴。客户端维护
   `offset = tickTimeMs − 到达时的 performance.now()`，
   采样点 = `performance.now() + offset − INTERP_DELAY_MS`。

`offset` 取**最近 2 秒滑动窗口内的最大值**。取最大值等于挑"延迟最低的那个样本"
（网络抖动只会让包更晚到、不会更早），窗口滑出即失效，所以不需要衰减常数，
也不会被一个偶然的早到包永久带偏。这比 EMA 少一个要调的参数。

窗口空（刚连上、或者两秒没收到包）时退化成"用最新一帧"，与现在的行为一致。

**这一段抽成 `client/net/ServerClock.ts`**，理由是它有三个可断言的行为
（正常抖动下 offset 稳定、挤在一起到达时时间轴仍均匀展开、窗口滑出后重新收敛），
塞在 `GameScene` 里没法单独测。`Interpolator` 本身不动 —— 它只是拿到了正确的时间戳。

### 3.2 自己瞬移 —— 追赶上限提高

`GameScene.ts:936-949`：

```ts
while (this.acc >= SIM_DT && guard < 8) { ... }
if (guard >= 8) this.acc = 0   // 丢弃积压
```

`8 × SIM_DT = 133ms`。帧时间一超过 133ms（卡的时候很容易），本地预测就
**丢掉一部分模拟时间**：服务端照常按 20Hz 推进，客户端少走了几步，
于是位置落后 → `Reconciler` 纠偏 → 自己被往前拽。卡得越厉害拽得越明显。

改法：两段语义分开。

| 量级 | 语义 | 行为 |
|---|---|---|
| `acc ≤ 20 × SIM_DT`（333ms） | 一次长帧 / GC | 全部追上，不丢 |
| `acc > 1s` | 标签页切走过 | 丢弃，与现在一致 |
| 中间 | 极端卡顿 | 每帧最多追 20 步，剩下的留在 `acc` 里下一帧继续 |

`MAX_CATCHUP_STEPS = 20` 进 `shared/constants.ts`（客户端专有，但常量都在那儿）。

**上限 20 是有约束的，不能随便调大**：追赶步数上限 = 单帧最多产生的输入条数
= 单条 `input` 消息里最多的条数（`outbox` 每帧都会被 flush，因为长帧必然
超过 `INPUT_SEND_MS`）。而 `MAX_INPUTS_PER_MSG = 60`，超了 `parseClientMsg`
返回 `null`，`server/net.ts:460` 会**直接断连**。20 留了三倍余量。

（顺带记下但本轮不做：一条格式非法的消息就断连，这个策略对"客户端偶尔超限"
太硬。改成丢弃该消息更合适，但那是协议健壮性的事，不在本轮范围。）

---

## 4. 客户端：三项都是"别建对象"

### 4.1 屏幕外的表现一律不建对象

`showEvent`（`GameScene.ts:491`）对**房间里的每一条**事件都建对象：
`popDamage` 一个 `Text`（Phaser 的 Text 每次新建都要建一张 canvas 纹理并上传），
`playHitSpark` 一个 `Graphics` + tween，再加一次 `sfx.play`。
而地图 2400×2400、视口 1280×720 —— 8 个人散开时**绝大多数事件发生在屏幕外**。

`client/render/project.ts` 加：

```ts
/** 世界坐标在不在摄像机视野内。margin 给特效的外扩留余量 */
export function inView(cam: Phaser.Cameras.Scene2D.Camera, x: number, y: number, margin: number): boolean
```

放这个文件是因为世界→屏幕的换算（`screenY`、`Y_SCALE`、`depthOf`）都在这儿，
视野判定要用同一套换算，分开写迟早对不上。

`showEvent` 按它分流：

| 事件 | 屏幕外时 |
|---|---|
| `damage` | 跳过 `popDamage` / `playHitSpark` / `sfx` / `shake`；**保留 `flashTarget`** |
| `heal` | 跳过 `floatText` |
| `cast` | 跳过 `playCastEffect`；**保留 `anim.strike`** |
| `death` | 跳过 `puffTarget` 的特效，但**必须仍然把 view 从 `mobViews` 摘掉** |

保留 `flashTarget` 与 `anim.strike` 是因为它们只给一个**已经存在**的 view
写一个时间戳，成本接近零，而它们是位置无关的表现 —— 玩家把镜头转回去时，
那只怪还在闪、那个人还在挥手，才是对的。

`death` 那一条要小心：`puffTarget` 里 `this.mobViews.delete(id)` 是**状态变更**
不是表现。屏幕外跳过整个 `puffTarget` 会让死掉的怪的视图永久泄漏
（`renderMobs` 的清理只看 `latestMobs`，而死怪确实不在里面 —— 会被清掉，
但要多绕一帧）。稳妥做法：屏幕外时也走 `mobViews.delete` + 直接 `destroy`，
只跳过 tween 和尘土。

**自己相关的一律不裁**：`onMe` 的伤害、自己的升级、自己的 `notice`、自己的拾取音效。
它们要么必然在视野内（自己在屏幕正中），要么是 HUD 提示。

### 4.2 飘字与火花池化

视野内的量照样大 —— 一群人打同一只怪时，每 tick 好几条伤害。

`client/render/Effects.ts` 里加两个固定大小的对象池：

- `Text` 池 24 个，给 `popDamage` 与 `floatText` 共用
- `Graphics` 池 16 个，给 `playHitSpark`

取用时 `setText` / `setPosition` / `setVisible(true)`，tween 结束还池而不是 `destroy`。
**池空时直接跳过这一条**，不新建 —— 一屏 24 个飘字之外的那几条本来也读不清，
而"最多 24 个"是一个能守住的上界，"需要多少建多少"不是。

`playHitSpark` 的几何每次带随机角度，还池后要重画；重画 6~9 条线仍远比
新建 `Graphics` + WebGL 资源便宜。

池只给这两个高频特效。技能特效（`playCastEffect` 那一族）不池化：
它们每种几何都不同，池化等于给每种效果各开一个池，复杂度换不回收益 ——
而且出招频率比挨打低一个量级。

### 4.3 音效同帧去重

混战里 20 声 `hit` 同时响是噪音，也是 20 次 `AudioContext` 节点创建。
`client/audio/sfx.ts` 加一个"本帧已播"的 `Set`，同名音效一帧只播一次，
`GameScene.update` 末尾清空。

### 4.4 菜单降到 10Hz

`client/ui/Menu.ts:313-316` 的 `update` 在菜单开着时每帧 `innerHTML` 全量重排。
浅比较救不了这个：`hp` / `exp` / `attackCd` 每帧都在动。

节流放在**调用点**（`GameScene.ts:990`）而不是 `Menu` 内部：这样菜单关着时
连 `MenuView` 对象都不构造（现在每帧都要 `latestRemotes.map(...)` 一个新数组）。

```
菜单关着 → 完全跳过
菜单开着 → 100ms 一次
```

HUD 保持 60Hz —— CD 圈要转，10Hz 的转圈看得出来是格的。

---

## 5. 射程容差：修"攻击怪不掉血"

### 5.1 根因

`shared/sim.ts:236-237` 是开火闸，两端跑的是同一份代码：

```ts
canAct && p.targetId && ctx.targetPos && p.attackCd === 0
&& inRange(p.x, p.y, PLAYER_R, ctx.targetPos.x, ctx.targetPos.y, MOB_R, ctx.attackRange)
```

同一份代码，喂进去的 `ctx.targetPos` 不是同一个时刻的：

- 服务端（`server/loop.ts:88`）：`room.mobs.get(...)` 的**实时**位置
- 客户端（`GameScene.ts:652`）：`this.latestMobs` —— **插值出来的 100ms 前**的位置

怪在动的时候两边算出不同结论。客户端认为够得着 → 挥手、出声、本地扣 CD；
服务端认为不够 → `stepPlayer` 干脆不吐 `attack` 动作，没有伤害、没有 cast 事件。
玩家看到的就是"挥了一下，怪没掉血"。帧率越低插值有效延迟越大，出现越频繁。

### 5.2 改法

`StepCtx` 加一个字段：

```ts
/** 开火判定的额外容差（px）。服务端填 RANGE_SLACK，客户端填 0 —— 见 spec §5 */
rangeSlack: number
```

`shared/sim.ts:237` 的判定改成 `ctx.attackRange + ctx.rangeSlack`。
`server/loop.ts` 的 ctx 填 `RANGE_SLACK`，`client/net/Reconciler.ts` 填 `0`。

**服务端比客户端宽，所以"客户端认为够得着"⇒"服务端一定也够得着"。**
这就是要的性质，也是单测要钉的那一条。

`shared/constants.ts`：

```ts
/**
 * 服务端开火判定的额外容差（px）。**只服务端用，客户端填 0。**
 *
 * 客户端喂给射程判定的是插值出来的位置（落后 INTERP_DELAY_MS），服务端喂的是
 * 实时位置 —— 同一份判定代码、两个时刻的输入，怪在动时会算出不同结论，
 * 玩家看到的是"挥了一下、怪不掉血"。让服务端宽这一档，客户端认为够得着的
 * 服务端就一定也够得着。
 *
 * 24 的来处：最快的怪是红貂 110 px/s（shared/mobs.ts）；链路差时插值的有效
 * 延迟会超过标称的 100ms（renderTime 追过最新帧时 sample 会退化成"用最新帧"），
 * 按 200ms 算 110 × 0.2 ≈ 22px，取 24。
 *
 * 玩家看到的射程不变：客户端仍然只在 60px 处才挥手，这一档只负责让服务端
 * 别否掉客户端已经承诺过的那一下。
 */
export const RANGE_SLACK = 24
```

### 5.3 一条实现禁令

**`rangeSlack` 只进 `sim.ts:237` 的开火闸，绝不能进 `sim.ts:212` 的 `reach`。**

```ts
const reach = ctx.attackRange + PLAYER_R + MOB_R   // ← 不加 slack
```

`reach` 决定"追到多近就停下来打"，它影响**位置**。两端的 `reach` 不一样，
预测与权威的落点就差 24px，每个快照都要纠偏一次 —— 修掉一个瞬移，
引入一个持续的小抖动。开火闸只影响"这一下打不打出去"，不影响位置，
所以只有它能不对称。

---

## 6. 改动清单

| 文件 | 改什么 |
|---|---|
| `scripts/perf.mjs` | 新增。压测 + 四个指标 + 退出码（§1） |
| `shared/protocol.ts` | `{t:'event'}` → `{t:'events'; evs}`（§2.1） |
| `shared/constants.ts` | `RANGE_SLACK`、`MAX_CATCHUP_STEPS`（§3.2 §5） |
| `shared/sim.ts` | `StepCtx.rangeSlack`；开火闸用它（§5.2） |
| `server/room.ts` | `ClientCtx.sendRaw`；`broadcast` 只序列化一次（§2.1） |
| `server/net.ts` | 提供 `sendRaw` 实现（§2.1） |
| `server/loop.ts` | 事件批量广播；`buildWorld` / `buildSelf` 拆分；ctx 填 slack（§2 §5） |
| `client/net/ServerClock.ts` | 新增。tick → 本地时间轴的映射（§3.1） |
| `client/net/Connection.ts` | `onEvents` 取代 `onEvent`（§2.1） |
| `client/net/Reconciler.ts` | ctx 填 `rangeSlack: 0`（§5.2） |
| `client/render/project.ts` | `inView`（§4.1） |
| `client/render/Effects.ts` | 飘字池、火花池（§4.2） |
| `client/audio/sfx.ts` | 同帧去重（§4.3） |
| `client/scenes/GameScene.ts` | 插值时间戳换 tick、追赶上限、事件裁剪、菜单节流（§3 §4） |

---

## 7. 验证顺序

每一步跑完 `npx vitest run` + `npx tsc --noEmit`，再跑 `perf.mjs` 记一行数据。

| # | 做什么 | 怎么验 |
|---|---|---|
| 1 | `perf.mjs` | 拿到基线四个数 |
| 2 | 事件批量化 + broadcast 复用（§2.1） | tick 频率、每客户端入站条数 |
| 3 | 快照拆分（§2.2） | 服务端 CPU |
| 4 | 插值时间轴（§3.1） | `tests/serverClock.test.ts` 新增：三帧挤在同一毫秒到达时时间轴仍均匀展开；乱序到达；窗口滑出后重新收敛 |
| 5 | 追赶上限（§3.2） | 单测：`acc` 在 133~333ms 之间时不丢步；> 1s 时丢弃 |
| 6 | FX 裁剪 + 池化 + 音效去重 + 菜单节流（§4） | 浏览器帧时间 p95 |
| 7 | 射程容差（§5） | 单测：客户端 ctx（slack 0）判在射程内 ⇒ 服务端 ctx（slack 24）必然也在。这是 §5.2 那个性质本身 |

**瞬移靠单测 + 一次真人复测收，不硬造客观判据。** 能想到的自动判据
（记录远端角色每帧位置、算最大单帧位移）要往产品代码里挖一个调试出口，
代价大于收益 —— 而 §3.1 的失效机制（时间轴被压扁）在单测里是完全确定的。

---

## 8. 明确不做

- **视野裁剪**（§2.3）：6-8 人省不出来，小地图会瞎。
- **角色渲染层改造**：`drawPlayer` / `drawMob` 每帧对每个角色 `clear()` 后重画
  几十条 path（`client/render/Actors.ts`，全文 174 处 fill/line 调用）。
  8 人 + 10 怪 = 每帧 18 块 Graphics 重建几何 —— 可能是瓶颈，也可能不是。
  §1 的帧时间数据出来之后再判，别在没数据的时候优化。
  两条备选路已经想清楚，留给下一轮：
  (a) 脏检查 —— 几何只在 anim / facing / flash 变化时重建，位置变化只 `setPosition`；
  (b) 烤雪碧图 —— 预渲染到 `RenderTexture`，按 (职业, 8 方向, 动作帧) 缓存，
      运行时只 `setFrame`；上限最高，但闪白要改成 tint、内存要占。
- **服务端回溯式 lag compensation**（存最近 8 tick 的怪位置、按客户端时刻判定）：
  比 §5 准，但要估每个客户端的 RTT、要存历史，是一块独立机制，
  明显超出本轮体量。§5 用 24px 的不对称换掉了它。
- **二进制协议**：JSON 在 8 人规模上不是瓶颈，§2.1 之后更不是。

---

## 9. 实现记录（2026-08-26 / 27）

### 9.1 §1 的数据把根因换了

`scripts/perf.mjs` 建好之后第一件事就是推翻了 §0 的判断。三组读数：

| 场景 | 读数 |
|---|---|
| 本机 8 人，真 GPU（Metal） | 服务端 CPU 4%、tick 19.45Hz、帧时间 p50 **7.0ms**、长任务 **0** 次 |
| 本机 8 人，SwiftShader 软件光栅化 | 帧时间 p50 66.7ms、长任务 **1066 ms/s**；CPU profile 里 **96% 是 `gl.bufferData` / `bufferSubData`** |
| **线上那台**，7 人 | tick 送达 **1.83 Hz**、到达间隔 p50 **352ms** / p95 **1908ms** / max **4.2s**、40 秒里 **57 次**两帧挤在一起 |

两条结论：

1. **无头下的帧时间与长任务是软件光栅化的假象。** SwiftShader 把顶点上传做成
   同步 memcpy，量到的是驱动成本；真 GPU 下同一个场面完全跑得动。所以 §8 把
   「角色渲染层改造」推后是对的判断 —— 而且现在有数据支撑，不再是猜。
   （perf.mjs 因此默认走 `--use-angle=metal`，`--swiftshader` 才退回软件。）
2. **真正的瓶颈是线上那台机器的公网上行。** 实测 `curl` 拉 1.34MB 的 bundle
   要 17.1s 与 19.1s 两次 → **~78 KB/s（0.6 Mbps）**，而一个客户端 20Hz 的
   快照流是 86 KB/s。**一个人就把整条上行占满了。**

于是三个症状是同一个瓶颈的三种表现：快照排队 → 世界每秒只更新两三次 →
远端位置成批地旧一两秒 → 插值瞬移、射程判定对不上。
容器 CPU 全程 2%，两核的机器负载 1.1 —— 服务端一侧的 CPU 优化（§2）
对这个症状几乎不起作用。

### 9.2 因此加的一项（不在原设计里）

**WS 开 `permessage-deflate`，不关上下文接管。** `server/index.ts` 一处配置。

快照是高度重复的 JSON（同一批键名、同一批 36 字符的 UUID 每 50ms 重来一遍），
而 deflate 默认跨消息共用字典，所以重复的那部分几乎不占字节。
实测 **13.7×**：每客户端 85.9 → **6.3 KB/s**，7 个人 44 KB/s，装得进 78。

这一条比任何手写的字段裁剪都划算，而且协议一个字不用改。
所以原本备选的那几条（短 id、把 `self` 里不常变的字段挪出每 tick、
delta 编码）**全部不做** —— 它们省下的正是压缩已经免费拿走的那部分。

`gzip` 同理补在 nginx 的 `location /sg/` 上（`deploy/market.conf`）：
静态产物不压的话首屏要等 17 秒。`gzip_proxied any` 与 `gzip_types` 两条
都是必需的，nginx 默认既不压反代来的响应、也只压 text/html。

### 9.3 与设计的偏离

1. **§2.3「不做视野裁剪」的理由要换。** 原文说的是「6-8 人省不出 CPU」——
   那句是对的但不相关，真正的约束是字节数。现在的理由是：压缩已经把重复
   拿走了，裁剪省下的是同一份收益，而它要换掉小地图看全图的能力。
2. **§4.3「音效同帧去重」不做。** `client/audio/sfx.ts` 本来就有按音效 id 的
   60ms 节流（`SFX_THROTTLE_MS`），比「每帧一次」更严。原设计漏看了。
3. **§4.1 的 `death` 分支要多一层。** `puffTarget` 里 `mobViews.delete` +
   `destroy` 是**状态变更**，不是表现；屏幕外整条跳过会让那块视图没人回收。
   现在摘除与销毁照做，只跳过 tween 与尘土。
4. **§4.4 的菜单节流要留一条逃生口。** 节流放在调用点之后，菜单第一次打开时
   `Menu.last` 还是 null，`render()` 直接返回 → 闪一下空面板再填上。
   加了 `Menu.hasData`，第一帧绕过节流。
5. **`inView` 的签名多收一个 `cam`。** 原设计写的是 `inView(x, y, margin)`，
   但视野矩形只有摄像机知道，而且它在**投影空间**里 —— 纵向要拿 `screenY`
   换过去比，不能直接拿世界 y。
6. **`perf.mjs` 的两个指标在做的过程中改过定义**，两次都是因为量错了东西：
   - 字节数一开始数的是 `message` 回调收到的 payload，那是**解压后**的。
     线上排队的是压缩后的字节，只有 TCP socket 知道（`_socket.bytesRead`）。
     现在两个都报，比值就是压缩率。
   - 「挤在一起」原本是一道闸。插值时间轴换成服务器 tick（§3.1）之后它
     不再造成瞬移，而开压缩本身会带来一些（zlib 走线程池，两个 tick 的快照
     可能被连着写出去）。降级成诊断项，闸改设在到达间隔 p95 上。
   - 机器人的行为也改过一次：第一版每 3 秒撒一个随机落点，结果它们一直在
     赶路、很少真的打起来（每秒只有 9 条事件）。改成锁最近的活怪 ——
     `attackTarget` 一发，服务端自己会寻路追过去，一条命令同时压到 A*、
     射程判定、伤害结算与事件广播。
7. **`vite.config.ts` 加了 `esbuild.keepNames`**（由 `PERF_KEEP_NAMES` 驱动）。
   `--profile` 时不保留函数名的话 profile 打出来全是单字母。整个关掉 minify
   试过：产物从 1.4MB 涨到 7.3MB，无头 Chromium 解析不完，页面进不去游戏。

### 9.4 验收

| 指标 | 本机 8 人（改前 → 改后） |
|---|---|
| 服务端 tick | 19.4 → 19.48 Hz |
| 每客户端线路入站 | 86.4 → **7.0 KB/s**（13.7×） |
| 每客户端消息数 | 30 → 26 条/s |
| 快照到达间隔 p95 | 54 → 54 ms |
| 帧时间 p50 / p95 | 8.1 / 13.8 → **6.1 / 7.9 ms** |
| 主线程长任务 | 0 → 0 ms/s |

单测 1029 条全过；`shot.mjs` 的截图、菜单页、`browser-check.mjs`
（无未捕获异常）、5 个 smoke 脚本全过。
瞬移与空挥的验收靠 `tests/serverClock.test.ts`（三帧挤在同一毫秒到达时
插值仍按 tick 均匀展开、乱序到达、窗口滑出后重新收敛）与
`tests/rangeSlack.test.ts`（客户端判在射程内 ⇒ 服务端一定也在；
slack 没有渗进追击的 reach）。
