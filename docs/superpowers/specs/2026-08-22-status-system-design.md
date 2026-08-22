# 状态（异常）系统 —— QQ三国 玩法迭代第 1 轮

日期：2026-08-22
状态：设计已确认，待实现计划
前置阅读：`docs/superpowers/reference/qq-sanguo-official-data.md`（本仓库唯一数值出处）

---

## 0. 背景：这是 5 轮里的第 1 轮

「按标准 QQ三国 玩法继续迭代」被拆成 5 轮，每轮各自一个 spec + plan + 实现周期。
顺序不是按重要性排的，而是按**依赖关系**与**官方数据是否齐备**排的——
考据文档 §5 明确列了还缺的东西（怪物数值、NPC 与任务链、生活技能），
而 §3.5/§3.6 已经把六职业 1~25 级的招式连异常效果全部核实。两个约束指向同一个顺序：

| 轮 | 内容 | 为什么在这个位置 | 数据来源 |
|---|---|---|---|
| **1（本文）** | 状态（异常）系统 | 后面每一轮都踩在它上面 | 官方技能表原文，已核实 |
| 2 | 多招式 + 技能栏 + 按级解锁 | 官方 1~25 级表现成；但这些招式的区别**就是**它们挂的异常 | §3.5/§3.6，已核实 |
| 3 | 战斗结算第二层：防御/命中/回避/暴击 + 法连 + 破甲 | 颤栗（命中 −10）、破甲这类异常要到这一轮才真的有意义 | 机制形状取知识库 `combat-mechanics.md`（二手），数值 demo 自调 |
| 4 | 装备 + 五铢经济 + NPC 商店 | 装备词条给的是防御/命中，第 3 轮不在就没处落 | 官方无装备数值，需先补考据或明标自创 |
| 5 | 组队 + 精英怪/BOSS | 仙术士的治疗盾、唤灵的法阵 buff 到这一轮才有服务对象 | 怪物数值官方缺（§5 第 2 条） |

第 4、5 轮开工前大概率要插一次考据。这一点现在就记下来，到时候不算意外。

**被排除的候选**（YAGNI 或数据不足）：转职（12 个转职职业）、灵兽/元神/奥义、
经脉/八阵图/飞升天书、家园、摆摊交易、通缉 PK。原作都有，但对「能玩起来」的贡献靠后。

---

## 1. 为什么第 1 轮是这个

官方技能表里几乎每一条招式的身份**就是它挂的异常**：追魂、缚足、颤栗、昏迷、
衰弱、摄魂、易伤、重伤、无力、破甲、虚弱、护盾。而当前实现里，
`PlayerState` 上的异常只有 `stun` 和 `slow` 两个裸秒数字段。

**没有状态系统，就没法忠实实现第二个技能。** 所以它必须在多招式之前。

### 1.1 本轮范围

- 状态引擎（目录 + 实例 + tick + 派生函数）
- 现有三招回填成正式状态：炽炎袭补追魂 DoT、霸王斧的昏迷、灵脉结络的减速
- 真元入体从服务端侧表改成正式状态（见 §7）
- 竹叶青咬中上中毒
- 状态 UI：血条上方图标 + 人物页列表

### 1.2 为什么不顺手多加几个带异常的招式

要加招式得先有技能栏（键位、已学集合、`cast` 命令带招式 id），那是第 2 轮的基建。
现在做就是重复劳动。**所以本轮可见变化有限**，这是知情的取舍：
唯一的新玩法感受来自「炽炎袭会上毒」和「被蛇咬会中毒」。

「让怪也上异常」是本轮唯一不依赖技能栏、又立刻能感受到的补法，
而且它把「怪 → 玩家」这条路一次打通——`MobNet` 现在完全没有异常字段，
怪身上的异常根本不同步。

---

## 2. 状态目录：`shared/status.ts`

纯数据 + 纯函数，不引用任何环境 API。这条规矩和 `shared/sim.ts`、
`shared/pathfind.ts` 一致，是「服务端与客户端调用同一份代码」的前提。

```ts
export type StatusId = 'zhuihun' | 'hunmi' | 'jiansu' | 'zaisheng' | 'zhongdu'

export type StatusEffect = 'dot' | 'regen' | 'moveMul' | 'actionBlock'

export interface StatusDef {
  name: string        // 「追魂」——官方叫法
  glyph: string       // 单字图标，不加载素材
  color: number       // 图标色
  harmful: boolean    // 供第 2 轮的太极清灵术（清除不利状态）用
  effect: StatusEffect
  interval?: number   // 仅 dot / regen：几秒一跳
}

export interface StatusInstance {
  id: StatusId
  remain: number      // 剩余秒数，由 dt 递减
  mag: number         // 幅度，按 effect 解释；actionBlock 不用，填 0
}
```

### 2.1 幅度挂实例、不挂目录 —— 这条是被官方数据逼出来的

追魂是**同一个状态名**但强度不同：饮血剑舞 −80/3s、分光斩影 −150/3s、
炽炎袭 −20/3s（考据文档 §3.6）。幅度放目录里就得造
「追魂 / 强追魂 / 超追魂」三个 id，那是假的分类。

所以目录只放**不变量**（名字、字形、颜色、是否有害、效果类别、跳间隔），
强度由施加它的那一招决定，落在实例的 `mag` 上。

附带好处：本轮不需要叠层也能表达强弱差异（见 §10）。

### 2.2 本轮的 5 种

| id | 名 | effect | 来源 | 数值 | 出处 |
|---|---|---|---|---|---|
| `zhuihun` | 追魂 | dot，interval 3 | 炽炎袭（阴阳士普攻） | mag 5 | 官方 −20/3s ÷ K |
| `hunmi` | 昏迷 | actionBlock | 霸王斧（豪杰技能） | duration 2 | 官方明写「令目标进入昏迷状态」 |
| `jiansu` | 减速 | moveMul | 灵脉结络（唤灵技能） | mag 0.5，duration 2 | 官方只写「降低移动速度」，**幅度 demo 自创** |
| `zaisheng` | 再生 | regen，interval 3 | 真元入体（仙术士技能） | mag 18，duration 12 | 官方 70/3s ÷ K，仓库现有值 |
| `zhongdu` | 中毒 | dot，interval 3 | 竹叶青咬中 | mag 3，duration 6 | **全部 demo 自创** |

中毒的数是这样定的：竹叶青 `atk 5`、`attackCd 1.4`，1 级玩家 90~160 血。
中毒 3/跳 × 2 跳 = 6，略多于一次咬击，做「被蛇咬要留意」的量级，不做致死威胁。
怪物数值官方缺（考据文档 §5 第 2 条），所以这三个数（mag 3 / duration 6 / interval 3）
**全部是 demo 自创**，等哪天补上怪物考据再校准。

**本轮 `applies` 没有概率字段，命中即施加。** 原作是有概率的
（游侠箭无虚发「概率叠 1–3 层」），但那条在第 2 轮的招式里，本轮不需要。

竹叶青的掉落表里本来就有「小毒囊」，上毒在原有设定里是接得上的，不是新造的设定。

---

## 3. 缩放系数 K = 4

官方 DoT 的数是按原作几千点血量定的。demo 角色 1 级只有 90~160 血——
直接搬，分光斩影（−150/3s）两跳打死一个满血剑侍。

**K 不能从官方血量推**：考据文档 §4 已核实「官方从不公布各职业的初始属性点」。

所以改从**仓库自己做过的唯一一次官方→demo 换算反解**：
真元入体官方「每 3 秒回复 70 点」，`shared/classes.ts` 里写的是 18。

```
70 ÷ 4 = 17.5 → round → 18   ✓ 与现有值精确吻合
```

**`K = 4`，定义在 `shared/status.ts` 一处**，附这段推导。规则：

```
demo 数值 = Math.round(官方数值 / K)
```

三点说明：

1. **本轮只有一条真的用到它**（追魂 20 → 5）。定义 K 的意义在于给后面四轮定口径：
   第 2 轮的饮血剑舞 −80 → −20、分光斩影 −150 → −38、怒海狂涛 −80 → −20
   全部机械换算，测试可以逐条断言，不用一条条讨论手感。
2. **官方没公布的数，K 不适用**。中毒、减速幅度、各种 DoT 的持续时长
   官方都没给，那些是 demo 自创，必须在注释里标明，不能假装是换算来的。
3. **固定值随等级自然贬值，这反而更还原**。原作里 1 级的追魂到 100 级也是
   聊胜于无。所以不改成「按最大生命百分比」——那是与官方不同的**机制**，
   不只是数值换算。

---

## 4. 招式怎么挂状态：`AttackSpec.applies`

现在 `AttackSpec` 上异常是分散的三处：`targeted.stun?`、`projectile.slow?`、
`line_aoe.slow`。全部删掉，换成任意原型都可带的一个可选字段：

```ts
applies?: { id: StatusId; duration: number; mag?: number }[]
```

理由：

- 「哪一招挂什么异常」变成**一处出处**。第 2 轮每条官方招式正好就是
  「一个判定原型 + 一张 applies 表」，加内容不用碰引擎。
- `SLOW_FACTOR = 0.5` 这个常量随之删掉。它把幅度写死成布尔
  （`p.slow > 0 ? SLOW_FACTOR : 1`），官方的缚足 −50、千符炼心 −75
  两个档位表达不出来。幅度改由实例带之后才有区分度。

`ally_regen` 原型也归并进来。它现在自带 `{interval, amount, duration}` 三个字段，
改成：

```ts
// 之前
skill: { kind: 'ally_regen', range: 208, interval: 3, amount: 18, duration: 12 }
// 之后
skill: { kind: 'ally_buff', range: 208, applies: [{ id: 'zaisheng', duration: 12, mag: 18 }] }
```

`interval` 归到状态目录（再生的跳间隔是「再生」这个状态的性质，不是招式的性质），
`amount` 归到实例的 `mag`（不同招式给的再生强度不同，见 §2.1）。

---

## 5. tick 的归属与预测边界

沿用仓库已有的分工：`stepPlayer` 返回 `SimAction[]`、服务器负责结算。

```ts
interface StatusTick { id: StatusId; effect: 'dot' | 'regen'; amount: number }

tickStatuses(list, dt): StatusTick[]       // 纯函数，两端都调；就地递减并移除到期项
  ├─ 服务器：拿 StatusTick 扣血 / 回血，并发 damage / heal 事件
  └─ 客户端：丢弃，只保留 remain 的递减用于图标计时
```

一跳的 `amount` 就是实例的 `mag`。一次 `dt` 里跨过多个 interval 时返回多条
（不是一条累加的）——这样服务端发出的 damage 事件数与实际跳数一致，
飘字数目才对得上。

### 5.1 同名异常重复命中：刷新规则

**用新实例的 `mag`，`remain` 取两者较大值。** 一条规则，两个字段都不留歧义：

- 强度由**最近一次**命中决定（刚被 −38 的分光斩影打中，追魂就该是 −38）
- 持续时间**只延长不缩短**（短的强 DoT 不该把长的弱 DoT 提前结束）

不做「先比 mag 再比 remain」那种复合比较：那会让一次强命中永远盖不住
一个长的弱状态，讲不清也测不顺。本轮 5 种异常的 `mag` 各自唯一，
所以这条规则只有第 2 轮才真正被内容触发，但现在就定下来并测掉。

**伤害一律不预测。** HP 只走快照，客户端预测 HP 必然发散。
但 `remain` 两端都递减，所以图标的倒计时是流畅的，和解时整体覆盖。

**`moveMul` 与 `actionBlock` 必须进预测。** 被减速时如果客户端不知道，
位置每帧都对不上、和解每帧都在纠偏。这和现在 `stun`/`slow` 进
`stepPlayer`（`sim.ts:96/139/177`）是同一个理由，不是新决定。

派生函数（纯函数，两端共用）：

```ts
moveMulOf(list): number        // 多个减速并存时取最强（见下）
actionBlockedOf(list): boolean
```

**多个同类异常并存时取最强，不相乘。** 官方没有给合并规则，这是 demo 的选择：
相乘会让两个 −50 叠成 −75，三个叠成 −87.5，很快就动不了了。取最强是
MOBA 类的通行做法，也更容易讲清。这条写进测试。

`Reconciler` 里 `base.stun = net.stun` / `base.slow = net.slow` 两行
（`Reconciler.ts:112-113`）换成 `base.statuses = net.statuses.map(...)` 深拷贝。

---

## 6. 协议改动

```ts
// PlayerNet：删两个，加一个
- stun: number
- slow: number
+ statuses: StatusNet[]

// MobNet：加一个（它现在完全没有异常字段）
+ statuses: StatusNet[]

// StatusNet = { id, remain, mag }
```

用对象而不是紧凑数组 `[id, remain, mag]`：快照里只有 ~27 个实体，
可读性比这点带宽值钱，而且 `InventorySlot` 已经是对象形态，保持一致。

**客户端 → 服务器方向零改动**，`parseClientMsg` 不用加校验——状态只由服务端下发。

---

## 7. 顺带删掉 `room.regens`

真元入体现在靠 `server/room.ts` 的 `regens: Map<string, {...}>` 一张
**服务端私有侧表**实现（`combatResolve.ts:211-255`），既不在 `PlayerState` 上
也不进协议。后果是**客户端今天完全看不到「再生」这个状态**——只能看到血在跳着涨。

改成正式状态之后这张侧表整个删掉，`room.ts:78/129`、
`combatResolve.ts` 里那段 tick 循环一并移除。这是本轮顺带做掉的清理，
不是无关重构：它和「状态要有统一出处」是同一件事。

---

## 8. UI

不加载任何素材（腾讯原始美术有版权），全部 Phaser `Graphics` / `Text` 画。
目录里的 `glyph` 与 `color` 是唯一数据源。

- **血条上方**：一排单字图标（毒 / 昏 / 慢 / 生），每个下方一条按 `remain / 初始时长`
  收缩的短横。自己、其他玩家、怪三者共用同一套画法。
- **人物页（Menu）**：列出当前状态的名字与剩余秒数。没有状态时显示「无」。

数量上限：同屏图标最多 4 个，超出不显示（本轮只有 5 种，实际到不了）。

---

## 9. 测试策略

`shared/status.ts` 是纯函数，所以主体逻辑全部可以在 node 环境单测，不需要 jsdom。

**`tests/status.test.ts`（新增）**

- `remain` 按 dt 递减；到 0 移除
- 同名异常重复命中按 §5.1 的规则刷新：取新 `mag`、`remain` 取较大值，不新增实例
  （分别测「新的更强更短」与「新的更弱更长」两个方向）
- DoT 跳数：dt 小于 interval 要累积；dt 大于 interval 要连跳多次（不能只跳一次）
- `moveMulOf`：无减速返回 1；一个 0.5 返回 0.5；两个 0.5 返回 0.5（**取最强而非相乘**）
- `actionBlockedOf`：昏迷期间为 true，到期为 false

**K 的可审计凭证（关键）**

```
expect(STATUSES 里追魂的换算).toBe(Math.round(20 / K))   // = 5
expect(Math.round(70 / K)).toBe(18)                      // 真元入体的现有值
```

把新旧两次换算钉在同一个 K 上。这是「单一缩放系数」这个决定的可执行凭证，
和 `tests/attrs.test.ts` 用 18 个黄金值钉住属性重构是同一个套路。

**`tests/combat.test.ts` / `tests/sim.*`（改）**

- 炽炎袭命中后目标带追魂
- 霸王斧命中后目标无法行动，2 秒后恢复
- 灵脉结络命中后目标位移距离确实变成一半（幅度真的生效，不是只挂了个标记）
- 竹叶青咬中玩家后玩家带中毒

**`tests/reconciler.test.ts`（改）** —— 状态从快照整体覆盖后不发散

**`scripts/smoke-status.mjs`（新增）** —— 真服务器 + 真 WebSocket：
阴阳士打中一只怪 → 快照里那只怪带追魂 → 之后不再出手，怪的血持续下降 → 追魂到期后停止。
这条覆盖「DoT 由服务端权威结算」这条链。

---

## 10. 明确不做，以及已知代价

本轮不做：

- **叠层（`stacks`）**。本轮 5 种异常全是单层刷新。官方需要叠层的是
  追魂风箭（10 层）、重伤 / 易伤 / 无力（3 层），全在第 2 轮的招式里。
- 护盾（唤灵之盾 / 玄盾）、命中/回避修正（颤栗 / 破邪 / 轻灵）、
  属性修正（衰弱 / 虚弱）、伤害修正（易伤 / 无力 / 重伤）——第 2、3 轮
- 驱散（太极清灵术是 25 级招式）——第 2 轮。`harmful` 字段本轮就位，为它留好。
- 状态持久化。下线即清，重连后没有状态。

**已知代价，写在这里备案：**

1. **第 2 轮加追魂风箭时协议要再改一次**（`StatusNet` 加 `stacks`）。
   两端同时部署、没有外部消费者，可以接受。现在就加的话，本轮没有任何内容会叠层，
   那段代码只有单测跑过——而「只有测试用得到的生产代码」比一次协议变更更糟。
2. **`effect` 只实现 4 类**。第 2、3 轮会加 `shield` / `hitMod` / `attrMod` /
   `dmgTakenMul`。`StatusEffect` 是可辨识联合，加成员是**增量**的，
   不需要反过来改引擎——这是选方案 A 而不是「继续加固定字段」的主要理由。
3. **本轮可见变化有限**（见 §1.2）。这是知情的取舍，不是漏做。

---

## 11. 受影响的文件

| 文件 | 改动 |
|---|---|
| `shared/status.ts` | **新增**：目录、K、实例、tick、派生函数 |
| `shared/types.ts` | `PlayerState` / `MobState`：删 `stun`/`slow`，加 `statuses` |
| `shared/classes.ts` | `AttackSpec` 删 `stun?`/`slow?`，加 `applies?`；`ally_regen` → `ally_buff` |
| `shared/constants.ts` | 删 `SLOW_FACTOR` |
| `shared/sim.ts` | tick 改走 `tickStatuses`；移速与可行动改走派生函数 |
| `shared/mobs.ts` | 竹叶青加 `applies`（中毒） |
| `shared/protocol.ts` | `PlayerNet` / `MobNet` 的状态字段 |
| `server/combatResolve.ts` | 施加状态；DoT/regen 结算；删 `ally_regen` 那段 |
| `server/room.ts` | 删 `regens` 侧表 |
| `server/loop.ts` | 快照里带上状态 |
| `client/net/Reconciler.ts` | 状态从快照整体覆盖 |
| `client/render/Effects.ts` | `ally_regen` → `ally_buff` 的原型改名要跟着改（特效按 `kind` 分派） |
| `client/render/`（新文件或 `Sprites.ts`） | 血条上方状态图标 |
| `client/ui/Menu.ts` | 人物页的状态列表 |
| `tests/status.test.ts` | **新增** |
| `tests/combat.test.ts`、`tests/sim.*.test.ts`、`tests/reconciler.test.ts`、`tests/classes.test.ts`、`tests/protocol.test.ts`、`tests/server.*.test.ts` | 跟着改 |
| `scripts/smoke-status.mjs` | **新增** |
| `README.md` | 状态系统一节 |
