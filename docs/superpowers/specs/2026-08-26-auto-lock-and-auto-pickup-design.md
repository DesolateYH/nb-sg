# 自动锁定 + 自动拾取 —— 少按两个键

日期：2026-08-26
状态：已实现（见 §6）
前置阅读：`shared/sim.ts`（cast 的四道闸）、`server/net.ts:23`（handlePickup）

---

## 0. 起点：两个每分钟都要按的键

现在打一只怪的最短操作是**三步**：右键点怪 → 按技能键 → 走过去按 C 捡东西。
中间那两步各有一半是废动作：

- **右键点怪**：`attackTarget` 命令的唯一作用是把 `p.targetId` 设上，而
  `targeted` / `projectile` 两类招式（六职业 52 条招式里占 32 条）没有它就打不出去。
  屏幕上只有一只怪时，"先点它"这一下不承载任何决策。
- **按 C 捡东西**：一只怪最多掉 6 件，撒在 `DROP_SCATTER_R = 20` 的圈里
  （`shared/constants.ts:71`），全在 `PICKUP_RANGE = 60` 内 —— 站着不动按 6 次 C，
  6 次的结果完全一样。

两项都不是"选择"，是手续。本轮把这两道手续删掉。

**不改的东西**：右键锁定与 C 键全部保留，语义一个字不动。这不是替换，是补一条更短的路。

---

## 1. 甲 · 技能自动锁定

### 1.1 规则

按技能键时（`GameScene.pressSlot`，键盘数字键 1~7 与触屏技能钮共用这一条路）：

| 情况 | 行为 |
|---|---|
| 这一招不需要锁定（`self_aoe` / `ground_aoe` / `ally_*` / `dispel` / `*_field` / `line_aoe`） | 原样，不受本轮影响 |
| 已锁着有效目标，且在**这一招的射程**内 | 原样发 `cast` |
| 已锁着有效目标，但超出这一招的射程 | 提示「打不到那么远」，**不发命令、不扣 CD**（见 §1.4） |
| 没有有效目标，射程内有活怪 | 自动锁最近那只，发 `cast` 时**带上它** |
| 没有有效目标，射程内没有活怪 | 提示「附近没有目标」，不发命令、不扣 CD |

"有效目标"直接复用现成的 `GameScene.targetPos()`：它返回 `null` 就代表
"没锁 / 锁的怪死了 / 锁的怪不在视野里 / 锁的玩家不是我的切磋对手"，
四种情况正是我们要补锁的四种情况。**判断"有效"只有这一处出处。**

**切磋中对手也是候选**。`pickMob`（右键）与 `targetPos`（解析）两处都已经
"把切磋对手当合法目标、且只当对手合法"，自动锁定是第三处，不跟着做就会出现
"切磋时按技能打中了旁边的野猪"。

### 1.2 两个新的纯函数（`shared/combat.ts`）

```ts
/** 这一招要不要锁定目标；要的话锁定范围是多少 */
lockRangeOf(spec: AttackSpec): number | null
//   targeted   → spec.range
//   projectile → spec.maxRange
//   其余       → null
```

```ts
/** 候选里离 (ax, ay) 最近、且在 range 内的那个的 id；没有就 null */
nearestLockable(
  cands: readonly Lockable[],          // { id, x, y, dead, r }
  ax: number, ay: number, ar: number,  // 施法者的圆心与半径
  range: number,
): string | null
```

放 `shared/combat.ts` 而不是塞进 `GameScene`：一是它们是纯几何、能单测；
二是 `lockRangeOf` 同时被 sim 的闸门与客户端的候选筛选用到，
落在 shared 才不会出现第二份"哪些招式要锁定"的说法。

距离判定沿用同文件的 `inRange`（含双方半径），与结算端 `applyTargeted` 用的是同一把尺子 ——
否则会出现"客户端认为够得着、服务端认为差 3 像素"的那种鬼故事。
候选带 `r` 是因为怪用 `MOB_R`、切磋对手用 `PLAYER_R`，两者不同。

### 1.3 协议与 sim

`cast` 命令加一个可选字段：

```ts
| { t: 'cast'; slot: number; x?: number; y?: number; targetId?: string }
```

校验与已有的 `attackTarget.id` 同规格（字符串、长度 1~64）。

`shared/sim.ts` 的 cast 分支，原来第四道闸是

```ts
if (move.spec.kind === 'targeted' && !p.targetId) return []
```

改成

```ts
const lockR = lockRangeOf(move.spec)
if (lockR !== null) {
  if (cmd.targetId) p.targetId = cmd.targetId   // 自动锁定，与出招同一子步
  if (!p.targetId) return []
}
```

三点说明：

1. **锁定与出招在同一个子步内完成**，没有"先发 attackTarget 下一帧再发 cast"
   的一帧延迟 —— 一个子步只带一条命令（`GameScene` 的 `pendingCmd` 是单值），
   拆成两条必然跨帧。
2. **确定性不受影响**。`targetId` 由 input 携带，和解重放时读到同一个值，
   得到同一个 `p.targetId`，纠偏距离仍恒为 0。
3. **闸门从只管 `targeted` 扩到也管 `projectile`**。见下节。

### 1.4 顺手修掉两处同族 bug

两处都是 `4f4be4f`（「锁定型技能没锁目标时静默烧 CD」）那一族的漏网，
不修的话自动锁定正好会撞上去：

**(a) `projectile` 没锁目标时静默烧 CD。** `sim.ts` 的闸只写了 `targeted`，
但 `spawnProjectile`（`server/combatResolve.ts:292`）开头同样是
`if (!p.targetId) return`。六职业共 **16 条** `projectile` 招式，
现在没锁目标按下去，CD 扣掉、弹丸不出膛、一声不响。
`lockRangeOf` 把这两类一起纳入闸门，(a) 自然消失。

**(b) 锁着射程外的目标按技能，CD 照扣、伤害为零。** `sim` 那道闸只问
"有没有目标"，不问"够不着吗"；够不着由结算端 `applyTargeted` 的 `inRange`
静默丢弃，而 CD 在那之前就扣了。§1.1 表格第三行（「打不到那么远」）把它挡在客户端。

**为什么 (b) 只挡在客户端、不进 sim。** `StepCtx.targetPos` 是**调用方在
调 `stepPlayer` 之前**按 `p.targetId` 解析好的一个坐标，而自动锁定会在这一步
之内把 `p.targetId` 换成另一只怪 —— 此时 `ctx.targetPos` 指的还是旧目标，
在 sim 里拿它做射程判断会判错对象。要在 sim 里判得准，得把 `targetPos`
从"一个坐标"改成"一个按 id 查坐标的函数"，那是 `StepCtx` / `Reconciler.ctxFor` /
`GameScene.targetPos` / `server/loop.ts` 四处签名加一批测试的改动，
换来的只是"防住一个改过的客户端浪费自己的 CD"。不值，明确不做。

被挡的两种情况都不发命令，所以服务端不会收到、也就不会扣 CD；
真有客户端硬发，服务端行为与今天完全一致（照旧扣 CD、照旧不结算）。

---

## 2. 乙 · 自动拾取

### 2.1 规则：只捡自己（含队友）打死的怪掉的

`DropState` 加 `ownerId: string | null`，值就是击杀者 —— 生成掉落的地方
（`server/combatResolve.ts:191`）手边正好有 `killerId`。

自动拾取的候选人 = **拥有者本人 + 拥有者当时队伍里的成员**
（`room.partyOf(ownerId)`，服务端状态）。范围仍是 `PICKUP_RANGE = 60`。

为什么不是"范围内谁都自动捡"：现在的手动规则是先到先得、无归属，
把它直接升级成自动，就等于"路过别人刚打完的尸堆会把他的掉落吸干，而且没法避免"。
**别人的掉落规则一个字不改**（还是谁都能捡），只是不会自动帮你捡 —— 想捡按 C。

无归属的掉落（DoT 打死时 `lastHitBy` 可能是空串，见 `combatResolve.ts:465`）
`ownerId` 记 `null`，永不自动拾取，手动 C 照旧。

### 2.2 位置：服务端 loop，不是客户端定时器

`server/loop.ts` 每 tick（TICK_RATE = 20 Hz）扫一遍 `room.drops`：有主的掉落找候选人里
**范围内最近的活人**（并列时取 id 字典序小的，保证与重放/多实例一致），
交给 §2.3 的 `grabDrop`。规模是 ≤60 件掉落 × 个位数玩家，每 tick 一次，可忽略。

放服务端而不是客户端的三个理由：

1. "东西自己进包"是世界规则，不是本地便利。放客户端的话，标签页被浏览器降频、
   或者玩家用的是另一个客户端，同一条规则就不成立了。
2. 客户端版必须自己限流（不然每帧一条 `pickup`），还必须自己判"背包塞不塞得下"
   （不判就会被服务端的「背包已满」notice 刷屏）—— 后者要把 `addItem` 的
   堆叠规则复制到客户端，等于第二份出处。
3. 队伍成员是服务端状态（`room.partyIdOf` 是私有字段，不进快照），客户端判不了。

### 2.3 一条捡取规则，两个入口

`server/net.ts` 把 `handlePickup` 里的判定抽成

```ts
grabDrop(room, p, d): 'ok' | 'full' | 'far'
```

范围检查 + `addItem` + 删掉落 + `markDirty` 都在里面。两个调用点：

| 入口 | `'full'` 时 | 成功时 |
|---|---|---|
| 手动 C（`handlePickup`） | 推 notice「背包已满」（今天的行为） | 客户端**本地已经**播过音效，不推事件 |
| 自动（loop） | **一声不响**，掉落留在地上 | 推 `pickup` 事件，客户端据此播音效 |

自动路径背包满时故意不提示：它每 tick 都会重试，提示就是每秒 20 条刷屏。
掉落还在脚下、图标还在闪，玩家按一下 C 就会看到「背包已满」—— 原因没有丢，
只是移到了主动查询的那一次。

### 2.4 音效：新事件 `pickup`

```ts
| { type: 'pickup'; playerId: string; dropId: string; itemId: ItemId }
```

客户端收到且 `playerId` 是自己 → 播和手动路径同一个音效
（五铢 `coin`，其余 `pickup`）。

**手动路径不推这个事件**，因为 `tryPickup` 已经在本地即时播了
（`GameScene.tryPickup` 的注释解释了为什么不等回执）。两边都推就会双响。

### 2.5 连带的可见变化

触屏 ⛏ 按钮的 `canPick`（`GameScene:759`）从此基本只为"别人的掉落"点亮 ——
自己的掉落在进范围的那一 tick 就没了。这是对的：那颗按钮剩下的唯一用途
正好就是手动去捡别人的东西。

---

## 3. 明确不做

- **设置开关**。两项都只是删手续，没有"想关掉"的场景；加开关要动
  `Settings` / localStorage 解析 / 设置面板 / 对应测试四处。
- **拾取半径、扫描间隔可调**。`PICKUP_RANGE` 与 tick 频率都已经有出处。
- **掉落归属倒计时**（前 N 秒只有拥有者能捡，之后放开）。40 秒 TTL 已经够短。
- **拾取飘字**。手动路径今天也只有音效，两条路保持一致。
- **把射程判断搬进 sim**（理由见 §1.4）。

---

## 4. 验证

**纯函数（新增 `tests/lockTarget.test.ts`）**

- `lockRangeOf`：`targeted` 给 `range`、`projectile` 给 `maxRange`、
  其余 9 种 kind 全给 `null`（用 `CLASSES` 里真实的招式各取一条）
- `nearestLockable`：射程边界上取到 / 差一点取不到、跳过 `dead`、
  两只等距时取先出现的那只、空候选与空射程返回 `null`、半径 `r` 参与判定

**sim / 协议**

- `tests/protocol.test.ts`：`cast` 带合法 `targetId` 解析通过；空串、65 字符、
  非字符串被拒
- `tests/sim.player.test.ts`：带 `targetId` 的 cast 会锁上并出招；
  `projectile` 没目标时**不扣 CD**（今天会扣，这条就是 §1.4(a) 的回归测试）
- `tests/reconciler.test.ts`：带 `targetId` 的 cast 重放后纠偏距离为 0

**服务端拾取（`tests/server.drops.test.ts`）**

- 掉落的 `ownerId` 是击杀者；DoT 无主时为 `null`
- 拥有者进范围 → 下一 tick 自动入包、掉落消失、推了 `pickup` 事件
- 陌生人站在同一位置 → 不自动捡
- 队友进范围 → 自动捡
- 拥有者背包满 → 掉落留在地上，且**没有** notice
- 无主掉落 → 谁都不自动捡，手动 C 仍能捡

**端到端**：`scripts/smoke-loot.mjs` 补一条"打死怪站着不动，掉落自己进包"。

---

## 5. 改动面

| 文件 | 改什么 |
|---|---|
| `shared/combat.ts` | 新增 `lockRangeOf` / `nearestLockable` |
| `shared/protocol.ts` | `cast.targetId` + 校验；新 `pickup` 事件 |
| `shared/sim.ts` | cast 第四道闸改写（含 `projectile`） |
| `shared/types.ts` | `DropState.ownerId` |
| `client/scenes/GameScene.ts` | `pressSlot` 自动锁定 + 两条提示；`pickup` 事件播音效 |
| `server/combatResolve.ts` | 生成掉落时写入 `ownerId` |
| `server/net.ts` | 抽出 `grabDrop`，`handlePickup` 改为调用它 |
| `server/loop.ts` | 每 tick 的自动拾取扫描 |

---

## 6. 实现记录（2026-08-26）

按设计实现完毕，与 spec 的三处偏离：

1. `nearestLockable` 多收一个施法者半径 `ar`（见 §1.2 的签名）。射程判定要走
   `inRange`，而那个函数两侧的半径都要给，写死 `PLAYER_R` 会让这个纯函数
   偷偷依赖「调用者一定是玩家」。
2. 提示文案定为「打不到那么远」与「附近没有目标」。
3. 客户端已锁目标的射程判定按「锁的是不是切磋对手」取半径（`PLAYER_R` / `MOB_R`，
   差 2px）—— 边界上与结算端用同一把尺子，这是 §1.2 那条要求的延伸。

顺带改到的两处**非产品代码**：

- `scripts/shot.mjs --loot` 截图前抹掉 `ownerId`。不抹的话下一 tick 就被自动
  收干净，截到的是一块空地。
- `scripts/smoke-loot.mjs` 重排：击杀时人留在中心村（验「拥有者在范围外不自动捡」），
  再走到掉落堆里（验自动拾取整堆 + pickup 事件），手动那几条改用无主 / 别人的掉落
  （那正是 `C` 键剩下的唯一用途）。

`keyHints` 与 README 的操作说明同步更新 —— 说明与实际对不上是这个文件当初
存在的理由。
