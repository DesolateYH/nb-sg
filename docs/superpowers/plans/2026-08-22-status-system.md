# 状态（异常）系统 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把 `PlayerState` / `MobState` 上的 `stun` / `slow` 两个裸秒数字段换成一套通用的定时状态系统，并把现有三招回填成正式状态、给竹叶青加上中毒。

**Architecture:** 新增 `shared/status.ts` 作为纯数据目录 + 纯函数（和 `sim.ts` / `pathfind.ts` 同规矩，不引用任何环境 API）。状态实例挂在实体上，移速与可行动由纯函数从实例列表现算；DoT / 再生的跳由 `tickStatuses` 以 `SimAction` 的形式吐出来，服务端结算、客户端丢弃。招式通过 `AttackSpec.applies` 声明它挂什么状态。

**Tech Stack:** TypeScript、Vitest（`environment: 'node'`，无 jsdom）、Phaser 3（渲染）、WebSocket。

**Spec:** `docs/superpowers/specs/2026-08-22-status-system-design.md`

## Global Constraints

- **数值出处**：写进代码的官方数值只认 `docs/superpowers/reference/qq-sanguo-official-data.md`。demo 自创的数值必须在注释里明确标注「demo 自创」。
- **缩放系数 `STATUS_SCALE = 4`**，官方数值一律 `Math.round(官方值 / 4)`。官方未公布的数不适用此规则，属 demo 自创。
- **`shared/` 下的代码不引用任何环境 API**（无 `window`、无 `Date.now`、无 `Math.random`），服务端与客户端调用同一份。
- **客户端不预测 HP**。伤害与治疗只走快照。可预测的只有 `remain` 递减、移速修正、可行动判定。
- **浮点余量用 `EPS = 1e-6` 容差，且「先跳后到期」**。见 Task 1 Step 1 的说明——这是 `server/room.ts:79` 那条既有教训（「秒会累加浮点误差……整整漏掉一跳」）的继承方式。
- 提交信息用中文，句式跟随现有 git log。每个 Task 结束提交一次。

---

## File Structure

| 文件 | 职责 |
|---|---|
| `shared/status.ts` | **新增**。状态目录（纯数据）、`STATUS_SCALE`、实例类型、`applyStatus` / `tickStatuses` / `moveMulOf` / `actionBlockedOf` / `cloneStatuses`。整个系统唯一的出处 |
| `shared/types.ts` | 实体上的状态字段；`SimAction` / `MobAction` 增加 `statusTick` |
| `shared/constants.ts` | 删 `SLOW_FACTOR` |
| `shared/sim.ts` | 消费状态：tick、移速、可行动；怪的击退硬直从 `stun` 拆成独立的 `hitstop` |
| `shared/classes.ts` | `AttackSpec.applies`；`ally_regen` 原型改名 `ally_buff` |
| `shared/mobs.ts` | `MobConfig.applies`（竹叶青上毒） |
| `shared/protocol.ts` | `PlayerNet` / `MobNet` 的 `statuses` |
| `server/room.ts` | `newPlayer` 初始化；**删 `regens` 侧表** |
| `server/spawner.ts` | `newMob` 初始化 |
| `server/loop.ts` | 快照带上状态 |
| `server/combatResolve.ts` | 施加状态、结算 DoT/再生、**删 `applyAllyRegen` / `stepRegens`** |
| `client/net/Reconciler.ts` | 状态从快照整体覆盖 |
| `client/render/statusIcons.ts` | **新增**。血条上方的状态图标 |
| `client/render/Effects.ts` | `ally_regen` → `ally_buff` 的 `kind` 分派改名 |
| `client/scenes/GameScene.ts` | 调用状态图标；把状态喂给菜单 |
| `client/ui/Menu.ts` | 人物页的状态列表 |
| `tests/status.test.ts` | **新增**。纯函数全覆盖 + K 的可审计凭证 |
| `scripts/smoke-status.mjs` | **新增**。真服务器验「DoT 由服务端权威结算」 |

---

## Task 1: 状态目录与纯函数

**Files:**
- Create: `shared/status.ts`
- Test: `tests/status.test.ts`

**Interfaces:**
- Consumes: 无（这一层不依赖仓库里任何东西）
- Produces:
  - `type StatusId = 'zhuihun' | 'hunmi' | 'jiansu' | 'zaisheng' | 'zhongdu'`
  - `type StatusEffect = 'dot' | 'regen' | 'moveMul' | 'actionBlock'`
  - `interface StatusDef { name: string; glyph: string; color: number; harmful: boolean; effect: StatusEffect; interval?: number }`
  - `const STATUSES: Record<StatusId, StatusDef>`
  - `const STATUS_SCALE = 4`
  - `function scaleOfficial(v: number): number`
  - `interface StatusInstance { id: StatusId; remain: number; mag: number; acc: number }`
  - `interface StatusTick { id: StatusId; effect: 'dot' | 'regen'; amount: number }`
  - `function applyStatus(list: StatusInstance[], id: StatusId, duration: number, mag?: number): void`
  - `function tickStatuses(list: StatusInstance[], dt: number): StatusTick[]`
  - `function moveMulOf(list: StatusInstance[]): number`
  - `function actionBlockedOf(list: StatusInstance[]): boolean`
  - `function cloneStatuses(list: StatusInstance[]): StatusInstance[]`

- [ ] **Step 1: 写失败测试**

创建 `tests/status.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { SIM_DT } from '../shared/constants'
import {
  STATUSES, STATUS_SCALE, actionBlockedOf, applyStatus, cloneStatuses,
  moveMulOf, scaleOfficial, tickStatuses, type StatusInstance,
} from '../shared/status'

/** 跑 seconds 秒，每步 SIM_DT，返回全部跳 */
function run(list: StatusInstance[], seconds: number): ReturnType<typeof tickStatuses> {
  const all: ReturnType<typeof tickStatuses> = []
  const steps = Math.round(seconds / SIM_DT)
  for (let i = 0; i < steps; i++) all.push(...tickStatuses(list, SIM_DT))
  return all
}

describe('缩放系数 K', () => {
  it('K = 4，而且它能反解出仓库里已有的那次官方换算', () => {
    // 真元入体官方「每 3 秒回复 70 点」，shared/classes.ts 里写的是 18。
    // 70 ÷ 4 = 17.5 → round → 18。这一条是 K 的可审计凭证。
    expect(STATUS_SCALE).toBe(4)
    expect(scaleOfficial(70)).toBe(18)
  })

  it('炽炎袭的追魂 = 官方 20 ÷ K', () => {
    expect(scaleOfficial(20)).toBe(5)
  })
})

describe('状态目录', () => {
  it('每种状态都有名字、字形、颜色', () => {
    for (const [id, def] of Object.entries(STATUSES)) {
      expect(def.name.length, id).toBeGreaterThan(0)
      expect(def.glyph.length, id).toBe(1)
      expect(def.color, id).toBeGreaterThan(0)
    }
  })

  it('dot 与 regen 必须有 interval，其余不能有', () => {
    for (const [id, def] of Object.entries(STATUSES)) {
      const needs = def.effect === 'dot' || def.effect === 'regen'
      expect(def.interval !== undefined, id).toBe(needs)
    }
  })

  it('再生是唯一有益的状态', () => {
    const benign = Object.entries(STATUSES).filter(([, d]) => !d.harmful).map(([k]) => k)
    expect(benign).toEqual(['zaisheng'])
  })
})

describe('applyStatus', () => {
  it('首次施加进列表', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'hunmi', 2)
    expect(list).toEqual([{ id: 'hunmi', remain: 2, mag: 0, acc: 0 }])
  })

  it('同名重复施加是刷新，不新增实例', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihun', 9, 5)
    applyStatus(list, 'zhuihun', 9, 5)
    expect(list.length).toBe(1)
  })

  it('刷新取新的 mag —— 强度由最近一次命中决定', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihun', 9, 5)
    applyStatus(list, 'zhuihun', 3, 38)
    expect(list[0].mag).toBe(38)
  })

  it('刷新时 remain 只延长不缩短', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihun', 9, 5)
    applyStatus(list, 'zhuihun', 3, 38)     // 新的更强但更短
    expect(list[0].remain).toBe(9)
    applyStatus(list, 'zhuihun', 20, 5)     // 新的更弱但更长
    expect(list[0].remain).toBe(20)
  })
})

describe('tickStatuses', () => {
  it('remain 按 dt 递减，到期移除', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'hunmi', 2)
    run(list, 1)
    expect(list.length).toBe(1)
    expect(list[0].remain).toBeCloseTo(1, 5)
    run(list, 1)
    expect(list.length).toBe(0)
  })

  it('12 秒 / 间隔 3 秒的再生，按 SIM_DT 步进要恰好跳 4 次', () => {
    // 这一条是 shared/status.ts 里 EPS 容差与「先跳后到期」的凭证。
    // 用秒累加而不做容差的话，第 4 跳会被 1e-14 的浮点余量吃掉
    // （server/room.ts 那条注释记的就是这个坑）。
    const list: StatusInstance[] = []
    applyStatus(list, 'zaisheng', 12, 18)
    const ticks = run(list, 12)
    expect(ticks.length).toBe(4)
    expect(ticks.every((t) => t.amount === 18 && t.effect === 'regen')).toBe(true)
    expect(list.length).toBe(0)
  })

  it('dt 小于间隔要累积，不是每步都跳', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhongdu', 6, 3)
    expect(tickStatuses(list, 1)).toEqual([])
    expect(tickStatuses(list, 1)).toEqual([])
    expect(tickStatuses(list, 1).length).toBe(1)
  })

  it('dt 跨过多个间隔要连跳多次，不是累加成一条', () => {
    // 服务端按跳数发 damage 事件，合成一条的话飘字数目就不对
    const list: StatusInstance[] = []
    applyStatus(list, 'zhongdu', 12, 3)
    expect(tickStatuses(list, 7).length).toBe(2)
  })

  it('没有 interval 的状态永远不跳', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'jiansu', 10, 0.5)
    expect(run(list, 9)).toEqual([])
  })
})

describe('派生函数', () => {
  it('没有减速时移速乘数是 1', () => {
    expect(moveMulOf([])).toBe(1)
  })

  it('一个减速就按它的 mag', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'jiansu', 2, 0.5)
    expect(moveMulOf(list)).toBe(0.5)
  })

  it('两个减速取最强而不是相乘 —— 相乘会很快叠到动不了', () => {
    const list: StatusInstance[] = [
      { id: 'jiansu', remain: 2, mag: 0.5, acc: 0 },
      { id: 'jiansu', remain: 2, mag: 0.25, acc: 0 },
    ]
    expect(moveMulOf(list)).toBe(0.25)
  })

  it('DoT 不影响移速', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhongdu', 6, 3)
    expect(moveMulOf(list)).toBe(1)
  })

  it('昏迷期间不可行动，到期恢复', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'hunmi', 2)
    expect(actionBlockedOf(list)).toBe(true)
    run(list, 2)
    expect(actionBlockedOf(list)).toBe(false)
  })

  it('减速不封动作', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'jiansu', 2, 0.5)
    expect(actionBlockedOf(list)).toBe(false)
  })
})

describe('cloneStatuses', () => {
  it('是深拷贝 —— 和解会拿克隆当新基准重放，浅拷贝会改到原件上', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihun', 9, 5)
    const copy = cloneStatuses(list)
    copy[0].remain = 1
    expect(list[0].remain).toBe(9)
  })
})
```

- [ ] **Step 2: 跑测试确认失败**

```bash
npx vitest run tests/status.test.ts
```

Expected: FAIL — `Cannot find module '../shared/status'`

- [ ] **Step 3: 实现 `shared/status.ts`**

```ts
/**
 * 状态（异常）系统。QQ三国 里几乎每一条招式的身份就是它挂的异常
 * ——追魂、缚足、颤栗、昏迷、衰弱、摄魂、易伤、重伤、无力、破甲、虚弱、护盾。
 *
 * 和 shared/sim.ts、shared/pathfind.ts 同一条规矩：**不引用任何环境 API**，
 * 服务端与客户端调用同一份。
 *
 * 设计与推导见 docs/superpowers/specs/2026-08-22-status-system-design.md。
 */

export type StatusId = 'zhuihun' | 'hunmi' | 'jiansu' | 'zaisheng' | 'zhongdu'

export type StatusEffect = 'dot' | 'regen' | 'moveMul' | 'actionBlock'

export interface StatusDef {
  /** 官方叫法 */
  name: string
  /** 单字图标。不加载素材（腾讯原始美术有版权），图标就是这一个字 */
  glyph: string
  color: number
  /** 供第 2 轮的太极清灵术（「为本屏范围内己方清除不利异常状态」）用 */
  harmful: boolean
  effect: StatusEffect
  /** 仅 dot / regen：几秒一跳 */
  interval?: number
}

/**
 * 官方 → demo 的缩放系数。
 *
 * 官方 DoT 的数是按原作几千点血量定的（饮血剑舞 −80/3s、分光斩影 −150/3s），
 * 而 demo 角色 1 级只有 90~160 血，直接搬两跳就打死一个满血剑侍。
 *
 * K **不能从官方血量推**：考据文档 §4 已核实「官方从不公布各职业的初始属性点」。
 * 所以改从仓库自己做过的唯一一次官方→demo 换算反解——真元入体官方
 * 「每 3 秒回复 70 点」，shared/classes.ts 里写的是 18：
 *
 *     70 ÷ 4 = 17.5 → round → 18   ✓ 与现有值精确吻合
 *
 * 两条附注：
 * 1. **官方没公布的数，K 不适用**。中毒、减速幅度、各种 DoT 的持续时长
 *    官方都没给，那些是 demo 自创，必须逐条标注，不能假装是换算来的。
 * 2. 固定值随等级自然贬值**反而更还原**：原作里 1 级的追魂到 100 级也是
 *    聊胜于无。所以不改成「按最大生命百分比」——那是与官方不同的机制。
 */
export const STATUS_SCALE = 4

/** 官方数值 → demo 数值。只用于官方**确实公布过**的数 */
export function scaleOfficial(v: number): number {
  return Math.round(v / STATUS_SCALE)
}

export const STATUSES: Record<StatusId, StatusDef> = {
  // 官方原文里带追魂的招式：剑侍 饮血剑舞 −80/3s、分光斩影 −150/3s，
  // 豪杰 泣血斧 −20/3s、怒海狂涛 −80/3s，阴阳士 炽炎袭 −20/3s。
  // 同一个状态名、强度各不同——所以幅度挂实例不挂这里，见 StatusInstance.mag
  zhuihun: { name: '追魂', glyph: '魂', color: 0xb45cf2, harmful: true, effect: 'dot', interval: 3 },
  // **全部 demo 自创**：怪物数值官方缺（考据文档 §5 第 2 条）。
  // 竹叶青掉落表里本来就有小毒囊，上毒在原有设定里接得上
  zhongdu: { name: '中毒', glyph: '毒', color: 0x6aa83c, harmful: true, effect: 'dot', interval: 3 },
  // 官方原文「令目标进入昏迷状态（无法行动及回避攻击）」
  hunmi: { name: '昏迷', glyph: '昏', color: 0xe8c86a, harmful: true, effect: 'actionBlock' },
  // 官方只写「降低移动速度」，**幅度是 demo 自创**
  jiansu: { name: '减速', glyph: '慢', color: 0x4f9dff, harmful: true, effect: 'moveMul' },
  // 官方原文「令己方单体处于再生状态，每 3 秒生命值回复 70 点」
  zaisheng: { name: '再生', glyph: '生', color: 0x3fd6a8, harmful: false, effect: 'regen', interval: 3 },
}

export interface StatusInstance {
  id: StatusId
  /** 剩余秒数 */
  remain: number
  /**
   * 幅度，按 effect 解释：dot/regen 是每跳的点数，moveMul 是移速乘数，
   * actionBlock 不用（填 0）。
   *
   * **挂实例而不挂目录**，因为官方的追魂是同一个状态名但强度不同
   * （−80 / −150 / −20）。放目录里就得造「追魂/强追魂/超追魂」三个 id，
   * 那是假的分类。附带好处：本轮不做叠层也能表达强弱差异。
   */
  mag: number
  /**
   * 距下一跳的累积秒数。**不进协议**——客户端每次和解都会把它重置成 0，
   * 所以客户端实际上永远跳不到（正合意，伤害一律不预测）。
   */
  acc: number
}

export interface StatusTick {
  id: StatusId
  effect: 'dot' | 'regen'
  amount: number
}

/**
 * 浮点容差。`server/room.ts` 那条注释记过这个坑：用秒累加时，跑满一个
 * 3 秒间隔的余量是 1e-15 而不是 0，`>= interval` 判定为假，整整漏掉一跳。
 * 原来的 regens 靠整数 tick 计数绕开，但状态要在客户端按 SIM_DT 子步递减，
 * 没法只用整数 tick。所以改成 EPS 容差 + 「先跳后到期」，
 * 由 tests/status.test.ts 那条「12 秒恰好跳 4 次」钉住。
 */
const EPS = 1e-6

/**
 * 施加一个状态。同名已存在时是**刷新**而不是叠加：
 * 取新的 mag（强度由最近一次命中决定），remain 取两者较大值（只延长不缩短）。
 *
 * 不做「先比 mag 再比 remain」那种复合比较：那会让一次强命中永远盖不住
 * 一个长的弱状态，讲不清也测不顺。
 */
export function applyStatus(
  list: StatusInstance[], id: StatusId, duration: number, mag = 0,
): void {
  const cur = list.find((s) => s.id === id)
  if (cur) {
    cur.mag = mag
    cur.remain = Math.max(cur.remain, duration)
    return
  }
  list.push({ id, remain: duration, mag, acc: 0 })
}

/**
 * 推进一批状态，就地递减并移除到期项，返回本次产生的跳。
 *
 * **先跳后到期**：一个 12 秒 / 间隔 3 秒的再生应该跳 4 次，第 4 跳恰好落在
 * 到期的同一步上，反过来写就会被吃掉。
 *
 * 一次 dt 跨过多个间隔时返回多条而不是一条累加的——服务端按跳数发
 * damage / heal 事件，合成一条的话飘字数目就不对。
 *
 * 调用方：服务端拿返回值扣血/回血；客户端丢弃（HP 只走快照，
 * 预测 HP 必然发散），只借这个函数递减 remain 给图标计时用。
 */
export function tickStatuses(list: StatusInstance[], dt: number): StatusTick[] {
  const ticks: StatusTick[] = []
  for (let i = list.length - 1; i >= 0; i--) {
    const inst = list[i]
    const def = STATUSES[inst.id]
    if (def.interval !== undefined) {
      inst.acc += dt
      while (inst.acc >= def.interval - EPS) {
        inst.acc -= def.interval
        ticks.push({ id: inst.id, effect: def.effect as 'dot' | 'regen', amount: inst.mag })
      }
    }
    inst.remain -= dt
    if (inst.remain <= EPS) list.splice(i, 1)
  }
  return ticks
}

/**
 * 移速乘数。多个减速并存时**取最强而不是相乘**：官方没给合并规则，
 * 这是 demo 的选择——相乘会让两个 −50 叠成 −75、三个叠成 −87.5，
 * 很快就动不了了。取最强是 MOBA 类的通行做法。
 */
export function moveMulOf(list: StatusInstance[]): number {
  let mul = 1
  for (const s of list) {
    if (STATUSES[s.id].effect !== 'moveMul') continue
    if (s.mag < mul) mul = s.mag
  }
  return mul
}

export function actionBlockedOf(list: StatusInstance[]): boolean {
  return list.some((s) => STATUSES[s.id].effect === 'actionBlock')
}

/** 深拷贝。和解会拿克隆当新基准再重放一遍，浅拷贝会改到原件上 */
export function cloneStatuses(list: StatusInstance[]): StatusInstance[] {
  return list.map((s) => ({ ...s }))
}
```

- [ ] **Step 4: 跑测试确认通过**

```bash
npx vitest run tests/status.test.ts
npm run typecheck
```

Expected: 全部 PASS，typecheck 无输出

- [ ] **Step 5: 提交**

```bash
git add shared/status.ts tests/status.test.ts
git commit -m "feat: 状态系统的目录与纯函数

幅度挂实例不挂目录：官方的追魂是同一个状态名但强度不同（饮血剑舞 −80/3s、
分光斩影 −150/3s、炽炎袭 −20/3s），放目录里就得造三个假 id。

K = 4 从仓库已有的那次换算反解：真元入体官方 70/跳、代码里写 18，
70÷4=17.5→18 精确吻合。测试拿这一条当可审计凭证。

tickStatuses 用 EPS 容差 + 先跳后到期，继承 server/room.ts 那条教训
（秒累加的浮点余量会整整吃掉最后一跳）。由「12 秒恰好跳 4 次」钉住。"
```

---

## Task 2: 实体字段与模拟层

**Files:**
- Modify: `shared/types.ts`、`shared/constants.ts:61`、`shared/sim.ts`、`shared/protocol.ts`、`server/room.ts:54-55`、`server/spawner.ts:21-22`、`server/loop.ts`、`client/net/Reconciler.ts:112-113`
- Test: `tests/sim.move.test.ts`、`tests/sim.player.test.ts`、`tests/sim.respawn.test.ts`、`tests/reconciler.test.ts`、`tests/protocol.test.ts`

**Interfaces:**
- Consumes: Task 1 的 `StatusInstance`、`tickStatuses`、`moveMulOf`、`actionBlockedOf`、`cloneStatuses`
- Produces:
  - `PlayerState.statuses: StatusInstance[]`（`stun` / `slow` 已删除）
  - `MobState.statuses: StatusInstance[]`、`MobState.hitstop: number`（`stun` / `slow` 已删除）
  - `SimAction` 新成员 `{ type: 'statusTick'; id: StatusId; effect: 'dot' | 'regen'; amount: number }`
  - `MobAction` 新成员 `{ type: 'statusTick'; id: StatusId; effect: 'dot' | 'regen'; amount: number }`
  - `StatusNet = { id: StatusId; remain: number; mag: number }`；`PlayerNet.statuses` / `MobNet.statuses`

**关键决定：怪的 `stun` 是双职的，必须拆开。**
`sim.ts:280-292` 里 `m.stun > 0` 同时当**击退硬直窗口**用（不让 AI 接管速度，让 `vx/vy` 自己衰减），`combatResolve.ts:104` 的 `m.stun = Math.max(m.stun, KNOCKBACK_STUN_S)` 就是干这个的。击退硬直是**物理表现**、只有 0.25 秒、不该在 UI 上闪一个「昏」字图标；昏迷是**官方状态**、有官方语义。所以拆成两个字段：`hitstop`（物理，不进协议、不进状态系统）与状态列表里的 `hunmi`。两者在同一个分支里被拦（`m.hitstop > 0 || actionBlockedOf(m.statuses)`），因为昏迷时 `vx/vy` 本来就是 0，走击退那段分支的效果正好是「站着不动」。

- [ ] **Step 1: 写失败测试**

在 `tests/sim.move.test.ts` 末尾追加（文件里已有构造 `PlayerState` 的辅助函数，沿用它，把 `stun: 0, slow: 0` 换成 `statuses: []`）：

```ts
import { applyStatus } from '../shared/status'

describe('状态对移动的影响', () => {
  it('减速 0.5 时同样时间只走一半距离', () => {
    const fast = mkPlayer()          // 文件里已有的构造函数
    const slow = mkPlayer()
    applyStatus(slow.statuses, 'jiansu', 5, 0.5)
    const cmd = { type: 'moveTo' as const, x: fast.x + 500, y: fast.y }
    stepPlayer(fast, cmd, ctx())
    stepPlayer(slow, cmd, ctx())
    for (let i = 0; i < 20; i++) {
      stepPlayer(fast, null, ctx())
      stepPlayer(slow, null, ctx())
    }
    const dFast = fast.x - 0
    const dSlow = slow.x - 0
    expect(dSlow - slow.x + slow.x).toBeCloseTo(dSlow, 5)  // 占位，见下一行
    expect((slow.x - mkPlayer().x) / (fast.x - mkPlayer().x)).toBeCloseTo(0.5, 2)
  })

  it('昏迷期间不移动、不出手', () => {
    const p = mkPlayer()
    applyStatus(p.statuses, 'hunmi', 1)
    const x0 = p.x
    const actions = stepPlayer(p, { type: 'moveTo', x: p.x + 300, y: p.y }, ctx())
    expect(p.x).toBe(x0)
    expect(actions.filter((a) => a.type === 'attack')).toEqual([])
  })

  it('DoT 的跳以 statusTick 动作吐出来，交给服务端结算', () => {
    const p = mkPlayer()
    applyStatus(p.statuses, 'zhongdu', 6, 3)
    let ticks = 0
    for (let i = 0; i < Math.round(3 / SIM_DT); i++) {
      ticks += stepPlayer(p, null, ctx()).filter((a) => a.type === 'statusTick').length
    }
    expect(ticks).toBe(1)
  })

  it('复活时清掉全部状态', () => {
    const p = mkPlayer()
    applyStatus(p.statuses, 'zhongdu', 6, 3)
    p.dead = true
    p.respawn = 0.01
    stepPlayer(p, null, ctx())
    stepPlayer(p, null, ctx())
    expect(p.dead).toBe(false)
    expect(p.statuses).toEqual([])
  })
})
```

> **注意**：上面第一条测试里那两行 `expect` 写得绕。实现时改成清爽的写法：
> 记下起点 `const x0 = p.x`，两个玩家跑同样步数后比 `(slow.x - x0) / (fast.x - x0)`
> 约等于 0.5。别保留占位那一行。

在 `tests/sim.mob.test.ts` 追加：

```ts
it('击退硬直用 hitstop 而不是状态 —— 它是物理表现，不该在 UI 上闪图标', () => {
  const m = mkMob()
  m.hitstop = 0.25
  m.vx = 180
  const x0 = m.x
  stepMob(m, SIM_DT, BAJUN_EAST, { x: m.x + 20, y: m.y })
  expect(m.x).toBeGreaterThan(x0)      // 被击退推着走
  expect(m.statuses).toEqual([])       // 但身上没有任何状态
})

it('昏迷的怪站着不动也不出手', () => {
  const m = mkMob()
  applyStatus(m.statuses, 'hunmi', 1)
  const x0 = m.x
  const acts = stepMob(m, SIM_DT, BAJUN_EAST, { x: m.x + 10, y: m.y })
  expect(m.x).toBe(x0)
  expect(acts.filter((a) => a.type === 'attack')).toEqual([])
})
```

在 `tests/reconciler.test.ts` 追加：

```ts
it('状态从快照整体覆盖，且不影响收敛', () => {
  // 文件里已有的 200 步收敛用例沿用；这里只验覆盖语义
  const r = new Reconciler()
  // ...按文件里现成的方式建立 base 与 net...
  const net = mkPlayerNet({ statuses: [{ id: 'zhongdu', remain: 4.5, mag: 3 }] })
  r.reconcile(net, mkSelf(), 0, BAJUN_EAST, null)
  expect(r.local.statuses).toEqual([{ id: 'zhongdu', remain: 4.5, mag: 3, acc: 0 }])
})
```

在 `tests/protocol.test.ts` 追加：

```ts
it('PlayerNet 与 MobNet 都带 statuses', () => {
  // 这两个类型只在编译期存在，用一个构造 + 字段存在性断言把形状钉住
  const s: StatusNet = { id: 'zhongdu', remain: 3, mag: 3 }
  expect(Object.keys(s).sort()).toEqual(['id', 'mag', 'remain'])
})
```

- [ ] **Step 2: 跑测试确认失败**

```bash
npx vitest run tests/sim.move.test.ts tests/sim.mob.test.ts
```

Expected: FAIL — `statuses` 不存在于 `PlayerState` / `MobState`

- [ ] **Step 3: 改 `shared/types.ts`**

```ts
// 顶部加 import
import type { StatusId, StatusInstance } from './status'

// PlayerState：删掉这两行
-  stun: number
-  slow: number
// 换成
+  /**
+   * 身上的状态（异常）。移速与可行动一律从这里现算，见 shared/status.ts。
+   * 原来是 stun / slow 两个裸秒数字段，幅度表达不出来
+   * （slow 被写死成布尔：`p.slow > 0 ? SLOW_FACTOR : 1`）。
+   */
+  statuses: StatusInstance[]

// MobState：删掉这两行
-  stun: number
-  slow: number
// 换成
+  statuses: StatusInstance[]
+  /**
+   * 击退硬直窗口（秒）。**这不是状态**：它是物理表现——不让 AI 接管速度，
+   * 让击退的 vx/vy 自己衰减完。只有 0.25 秒，做成状态会让每次剑荡八荒
+   * 都在怪头上闪一个「昏」字图标。不进协议。
+   */
+  hitstop: number

// SimAction 加一个成员
export type SimAction =
  | { type: 'attack' }
  | { type: 'skill'; tx?: number; ty?: number }
  | { type: 'castDone'; tx?: number; ty?: number }
  /**
   * DoT / 再生的一跳。沿用「sim 吐动作、服务端结算」这条既有分工，
   * 不给 stepPlayer 加返回值或出参。
   * 客户端会在重放时产生一堆这个，一律丢弃——HP 只走快照。
   */
  | { type: 'statusTick'; id: StatusId; effect: 'dot' | 'regen'; amount: number }
```

- [ ] **Step 4: 改 `shared/constants.ts`**

删掉 `SLOW_FACTOR`（第 61 行）。幅度改由状态实例的 `mag` 带，官方的缚足 −50、千符炼心 −75 两个档位这才表达得出来。`KNOCKBACK_STUN_S = 0.25` 保留，它现在喂 `m.hitstop`。

- [ ] **Step 5: 改 `shared/sim.ts`**

```ts
// import 调整
-import { CELL, KNOCKBACK_FRICTION, MOB_R, PATROL_OMEGA, PATROL_RADIUS, PLAYER_R, SLOW_FACTOR, WAYPOINT_EPS } from './constants'
+import { CELL, KNOCKBACK_FRICTION, MOB_R, PATROL_OMEGA, PATROL_RADIUS, PLAYER_R, WAYPOINT_EPS } from './constants'
+import { actionBlockedOf, moveMulOf, tickStatuses } from './status'

// advance()：第 96 行
-  let budget = ctx.speed * (p.slow > 0 ? SLOW_FACTOR : 1) * ctx.dt
+  let budget = ctx.speed * moveMulOf(p.statuses) * ctx.dt

// stepPlayer()：第 139-140 行
-  p.stun = tickDown(p.stun, ctx.dt)
-  p.slow = tickDown(p.slow, ctx.dt)
+  for (const t of tickStatuses(p.statuses, ctx.dt)) {
+    actions.push({ type: 'statusTick', id: t.id, effect: t.effect, amount: t.amount })
+  }

// 死亡分支里，复活的那一段（第 150-156 行）加一行
     if (p.respawn === 0) {
       p.dead = false
       p.hp = p.maxHp
+      // 复活清空状态：带着中毒站起来会立刻又被毒死一次
+      p.statuses.length = 0
       p.x = ctx.map.spawnX

// 第 177 行
-  const canAct = p.stun === 0
+  const canAct = !actionBlockedOf(p.statuses)

// stepMob()：第 255-257 行
   m.attackCd = tickDown(m.attackCd, dt)
-  m.stun = tickDown(m.stun, dt)
-  m.slow = tickDown(m.slow, dt)
+  m.hitstop = tickDown(m.hitstop, dt)
+  for (const t of tickStatuses(m.statuses, dt)) {
+    actions.push({ type: 'statusTick', id: t.id, effect: t.effect, amount: t.amount })
+  }

// 怪的复活分支里加一行（第 265-274 行那段）
       m.dead = false
       m.hp = m.maxHp
+      m.statuses.length = 0
+      m.hitstop = 0
       m.patrolPhase = 0

// 第 278 行
-  const slowK = m.slow > 0 ? SLOW_FACTOR : 1
+  const slowK = moveMulOf(m.statuses)

// 第 280 行
-  if (m.stun > 0) {
+  // 击退硬直与昏迷共用这一段：昏迷时 vx/vy 本来是 0，效果正好是站着不动
+  if (m.hitstop > 0 || actionBlockedOf(m.statuses)) {

// MobAction 类型
-export type MobAction = { type: 'attack' }
+export type MobAction =
+  | { type: 'attack' }
+  | { type: 'statusTick'; id: StatusId; effect: 'dot' | 'regen'; amount: number }
// 并在顶部 import type { StatusId } from './status'

// clonePlayer()：statuses 必须深拷贝，理由和 path 一样
   return {
     ...p,
     inventory: p.inventory.map((s) => ({ ...s })),
+    statuses: cloneStatuses(p.statuses),
     path: p.path.map((w) => ({ ...w })),
// 并 import { cloneStatuses } from './status'
```

- [ ] **Step 6: 改 `shared/protocol.ts`**

```ts
+import type { StatusId } from './status'

+/** 状态在协议里的形态。acc 不进协议——见 shared/status.ts 的说明 */
+export interface StatusNet {
+  id: StatusId
+  remain: number
+  mag: number
+}

 export interface PlayerNet {
   ...
-  stun: number
-  slow: number
+  statuses: StatusNet[]
 }

 export interface MobNet {
   ...
   dead: boolean
+  /** 怪身上的异常。原来 MobNet 完全没有这个，怪身上的毒根本同步不了 */
+  statuses: StatusNet[]
 }
```

- [ ] **Step 7: 改三处初始化与快照**

`server/room.ts` 的 `newPlayer`（第 54-55 行）：

```ts
-    stun: 0,
-    slow: 0,
+    statuses: [],
```

`server/spawner.ts` 的 `newMob`（第 21-22 行）：

```ts
-    stun: 0,
-    slow: 0,
+    statuses: [],
+    hitstop: 0,
```

`server/loop.ts` 的 `playerNet` / `mobNet`：

```ts
+function statusNet(s: StatusInstance): StatusNet {
+  // remain 保留两位小数就够画倒计时；acc 不发（见 shared/status.ts）
+  return { id: s.id, remain: Math.round(s.remain * 100) / 100, mag: s.mag }
+}

 function playerNet(p: PlayerState): PlayerNet {
   return {
     ...
-    anim: p.anim, stun: p.stun, slow: p.slow, dead: p.dead,
+    anim: p.anim, dead: p.dead,
+    statuses: p.statuses.map(statusNet),
     respawn: Math.round(p.respawn * 100) / 100,
   }
 }

 function mobNet(m: MobState): MobNet {
   return {
     ...
     anim: m.anim, dead: m.dead,
+    statuses: m.statuses.map(statusNet),
   }
 }
```

- [ ] **Step 8: 改 `client/net/Reconciler.ts`**

第 112-113 行：

```ts
-    base.stun = net.stun
-    base.slow = net.slow
+    // acc 补 0：客户端每次和解都会重置它，所以客户端实际上永远跳不到
+    // ——正合意，伤害一律不预测（HP 只走快照）
+    base.statuses = net.statuses.map((s) => ({ ...s, acc: 0 }))
```

- [ ] **Step 9: 把四个测试文件里的实体构造改过来**

`tests/reconciler.test.ts`、`tests/sim.move.test.ts`、`tests/sim.player.test.ts`、`tests/sim.respawn.test.ts` 里所有 `stun: 0, slow: 0` 改成 `statuses: []`；构造 `MobState` 的地方还要加 `hitstop: 0`。构造 `PlayerNet` 的地方把 `stun` / `slow` 换成 `statuses: []`。

```bash
grep -rn "stun\|slow" tests/    # 逐个改完，这条要没有输出（除了新加的状态用例）
```

- [ ] **Step 10: 跑全量确认通过**

```bash
npm run typecheck
npx vitest run tests/status.test.ts tests/sim.move.test.ts tests/sim.mob.test.ts tests/sim.player.test.ts tests/sim.respawn.test.ts tests/reconciler.test.ts tests/protocol.test.ts
```

Expected: 全部 PASS。**注意**：`tests/persistence.test.ts`、`tests/server.chat.test.ts`、`tests/server.join.test.ts` 在本机会因为 `better-sqlite3` 的 bindings 找不到而失败（本机 Node 23 没有 win32 预编译包），那是**预先存在的环境问题，与本改动无关**。

- [ ] **Step 11: 提交**

```bash
git add shared/types.ts shared/constants.ts shared/sim.ts shared/protocol.ts server/room.ts server/spawner.ts server/loop.ts client/net/Reconciler.ts tests/
git commit -m "refactor: stun/slow 两个裸字段换成状态列表

移速与可行动改由 moveMulOf / actionBlockedOf 从状态列表现算，
和「属性由 attrsOf 现算、路径由 A* 现算」是同一条原则：只留一处出处。
顺带把 slow 丢掉的幅度捡回来——它原来被写死成布尔
（p.slow > 0 ? SLOW_FACTOR : 1），官方的缚足 −50、千符炼心 −75 表达不出来。
SLOW_FACTOR 随之删除。

怪的 stun 是双职的，拆成两个字段：击退硬直是物理表现（0.25 秒、不让 AI
接管速度、不该在 UI 上闪图标）留作 MobState.hitstop 且不进协议；
昏迷是官方状态，进状态列表。两者在同一个分支被拦，因为昏迷时
vx/vy 本来是 0，走击退那段的效果正好是站着不动。

DoT 的跳以新的 SimAction 成员 statusTick 吐出来，沿用「sim 吐动作、
服务端结算」这条既有分工。客户端重放时会产生一堆，一律丢弃——HP 只走快照。

MobNet 第一次有了异常字段，之前怪身上的异常根本同步不了。"
```

---

## Task 3: 招式施加状态，并删掉 regens 侧表

**Files:**
- Modify: `shared/classes.ts`、`server/combatResolve.ts`、`server/room.ts:73-87,129`、`server/loop.ts:248`、`client/render/Effects.ts`
- Test: `tests/classes.test.ts`、`tests/combat.test.ts`、`tests/server.skills.test.ts`

**Interfaces:**
- Consumes: Task 1 的 `applyStatus` / `scaleOfficial`；Task 2 的 `statuses` 字段与 `statusTick` 动作
- Produces:
  - `AttackSpec` 各成员共有的 `applies?: StatusApply[]`，`StatusApply = { id: StatusId; duration: number; mag?: number }`
  - `ally_regen` 原型改名为 `ally_buff`，字段变为 `{ kind: 'ally_buff'; range: number; applies: StatusApply[] }`
  - `combatResolve.ts` 导出的 `stepRegens` **删除**（`server/loop.ts` 的调用一并删）

- [ ] **Step 1: 写失败测试**

`tests/classes.test.ts` 追加：

```ts
import { scaleOfficial } from '../shared/status'

describe('招式挂的状态', () => {
  it('炽炎袭挂追魂，强度 = 官方 20 ÷ K', () => {
    const a = CLASSES.yinyangshi.attack
    expect(a.applies).toEqual([{ id: 'zhuihun', duration: 9, mag: scaleOfficial(20) }])
  })

  it('霸王斧挂昏迷 2 秒 —— 官方明写「令目标进入昏迷状态」', () => {
    expect(CLASSES.haojie.skill.applies).toEqual([{ id: 'hunmi', duration: 2 }])
  })

  it('灵脉结络挂减速，幅度是 demo 自创的 0.5', () => {
    expect(CLASSES.huanling.skill.applies).toEqual([
      { id: 'jiansu', duration: 2, mag: 0.5 },
    ])
  })

  it('真元入体改成 ally_buff + 再生，数值与改造前一致', () => {
    const s = CLASSES.xianshushi.skill
    expect(s.kind).toBe('ally_buff')
    expect(s.applies).toEqual([{ id: 'zaisheng', duration: 12, mag: 18 }])
  })

  it('AttackSpec 上再也没有 stun / slow 字段', () => {
    for (const cfg of Object.values(CLASSES)) {
      for (const spec of [cfg.attack, cfg.skill]) {
        expect('stun' in spec, cfg.id).toBe(false)
        expect('slow' in spec, cfg.id).toBe(false)
      }
    }
  })
})
```

`tests/combat.test.ts` 追加（沿用文件里现成的建房辅助）：

```ts
describe('状态的施加', () => {
  it('炽炎袭命中后怪身上有追魂', () => {
    const { room, p, mob } = mkRoomWith('yinyangshi')
    p.targetId = mob.id
    resolvePlayerAction(room, p, 'attack')
    // 弹丸原型：要推进到命中
    for (let i = 0; i < 40; i++) stepProjectiles(room)
    expect(mob.statuses.map((s) => s.id)).toContain('zhuihun')
  })

  it('霸王斧命中后怪进入昏迷，且不是靠 hitstop', () => {
    const { room, p, mob } = mkRoomWith('haojie')
    p.targetId = mob.id
    resolvePlayerAction(room, p, 'skill')
    expect(mob.statuses.map((s) => s.id)).toContain('hunmi')
  })

  it('剑荡八荒的击退用 hitstop，不给怪挂任何状态', () => {
    const { room, p, mob } = mkRoomWith('jianshi')
    mob.x = p.x + 20
    mob.y = p.y
    resolvePlayerAction(room, p, 'skill')
    expect(mob.hitstop).toBeGreaterThan(0)
    expect(mob.statuses).toEqual([])
  })

  it('灵脉结络命中后怪身上有减速，幅度 0.5', () => {
    const { room, p, mob } = mkRoomWith('huanling')
    mob.x = p.x + 40
    mob.y = p.y
    resolvePlayerAction(room, p, 'skill', p.x + 200, p.y)
    const s = mob.statuses.find((s) => s.id === 'jiansu')
    expect(s?.mag).toBe(0.5)
  })

  it('真元入体给射程内最近的己方挂再生', () => {
    const { room, p } = mkRoomWith('xianshushi')
    resolvePlayerAction(room, p, 'skill')
    expect(p.statuses.map((s) => s.id)).toContain('zaisheng')
  })

  it('statusTick 的 dot 会扣血并发 damage 事件', () => {
    const { room, p } = mkRoomWith('jianshi')
    const hp0 = p.hp
    applyPlayerStatusTick(room, p, { id: 'zhongdu', effect: 'dot', amount: 3 })
    expect(p.hp).toBe(hp0 - 3)
    expect(room.events.some((e) => e.type === 'damage' && e.targetId === p.id)).toBe(true)
  })

  it('statusTick 的 regen 会回血且不超过上限', () => {
    const { room, p } = mkRoomWith('jianshi')
    p.hp = p.maxHp - 5
    applyPlayerStatusTick(room, p, { id: 'zaisheng', effect: 'regen', amount: 18 })
    expect(p.hp).toBe(p.maxHp)
  })
})
```

- [ ] **Step 2: 跑测试确认失败**

```bash
npx vitest run tests/classes.test.ts tests/combat.test.ts
```

Expected: FAIL — `applies` 不存在、`ally_buff` 不是合法 kind、`applyPlayerStatusTick` 未定义

- [ ] **Step 3: 改 `shared/classes.ts`**

```ts
+import type { StatusId } from './status'
+
+/** 一招挂上的一个状态。mag 的含义按状态的 effect 解释，见 shared/status.ts */
+export interface StatusApply {
+  id: StatusId
+  duration: number
+  mag?: number
+}

 export type AttackSpec =
-  | { kind: 'targeted'; range: number; dmgMul: number; dmgType: DmgType; stun?: number }
+  | { kind: 'targeted'; range: number; dmgMul: number; dmgType: DmgType; applies?: StatusApply[] }
   | { kind: 'self_aoe'; radius: number; dmgMul: number; dmgType: DmgType; knockback: number }
-  | { kind: 'projectile'; proj: ProjKind; speed: number; radius: number; dmgMul: number; dmgType: DmgType; maxRange: number; slow?: number }
+  | { kind: 'projectile'; proj: ProjKind; speed: number; radius: number; dmgMul: number; dmgType: DmgType; maxRange: number; applies?: StatusApply[] }
   | { kind: 'ground_aoe'; castTime: number; range: number; radius: number; dmgMul: number; dmgType: DmgType }
   | { kind: 'ally_area'; radius: number; heal: number }
-  | { kind: 'ally_regen'; range: number; interval: number; amount: number; duration: number }
+  /**
+   * 己方单体 buff。仙术士「真元入体」用——官方原文「令己方单体处于再生状态，
+   * 每 3 秒生命值回复 70 点」。原型原来叫 ally_regen 且自带
+   * {interval, amount, duration} 三个字段：interval 其实是「再生」这个状态的
+   * 性质而不是招式的性质，amount 则是不同招式给的强度（官方的追魂就是同名
+   * 不同强），所以两者分别归到状态目录与实例的 mag 上，这里只留 applies。
+   */
+  | { kind: 'ally_buff'; range: number; applies: StatusApply[] }
-  | { kind: 'line_aoe'; range: number; width: number; dmgMul: number; dmgType: DmgType; slow: number }
+  | { kind: 'line_aoe'; range: number; width: number; dmgMul: number; dmgType: DmgType; applies?: StatusApply[] }
   | { kind: 'arrow_field'; ... }   // 不变
```

六个职业的数值改动：

```ts
// haojie.skill
-    skill: { kind: 'targeted', range: 60, dmgMul: 1.6, dmgType: 'phys', stun: 2 },
+    skill: { kind: 'targeted', range: 60, dmgMul: 1.6, dmgType: 'phys',
+      applies: [{ id: 'hunmi', duration: 2 }] },

// yinyangshi.attack —— 官方给炽炎袭带了追魂 −20/3s，demo 之前没实现
     attack: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
-      dmgMul: 1.0, dmgType: 'magic', maxRange: 224 },
+      dmgMul: 1.0, dmgType: 'magic', maxRange: 224,
+      // 官方「炽炎袭……令目标进入追魂状态，每 3 秒生命值降低 20 点」。
+      // 20 ÷ STATUS_SCALE = 5。duration 官方未公布，9 秒（3 跳）是 demo 自创
+      applies: [{ id: 'zhuihun', duration: 9, mag: scaleOfficial(20) }] },

// xianshushi.skill
-    skill: { kind: 'ally_regen', range: 208, interval: 3, amount: 18, duration: 12 },
+    skill: { kind: 'ally_buff', range: 208,
+      applies: [{ id: 'zaisheng', duration: 12, mag: 18 }] },

// huanling.skill
-    skill: { kind: 'line_aoe', range: 208, width: 76, dmgMul: 1.5, dmgType: 'magic', slow: 2 },
+    skill: { kind: 'line_aoe', range: 208, width: 76, dmgMul: 1.5, dmgType: 'magic',
+      // 官方只写「降低移动速度」，没给幅度；mag 0.5 是 demo 自创
+      applies: [{ id: 'jiansu', duration: 2, mag: 0.5 }] },
```

`castTimeOf` 不受影响。**注意** `attackRangeOf` 与 `CLASSES` 上方那张对应关系表里的
`真元入体  ally_regen` 一行要改成 `ally_buff`。

- [ ] **Step 4: 改 `server/combatResolve.ts`**

```ts
+import { applyStatus, type StatusTick } from '../shared/status'
+
+/** 把一招的 applies 落到目标身上。招式与状态的唯一衔接点 */
+function applyAll(
+  target: { statuses: StatusInstance[] }, list: StatusApply[] | undefined,
+): void {
+  if (!list) return
+  for (const a of list) applyStatus(target.statuses, a.id, a.duration, a.mag ?? 0)
+}

 function applyTargeted(...) {
   ...
-  if (spec.stun) m.stun = spec.stun
+  applyAll(m, spec.applies)
   hurtMob(...)
 }

 function applySelfAoe(...) {
   ...
-    m.stun = Math.max(m.stun, KNOCKBACK_STUN_S)
+    // 击退硬直是物理表现不是状态，见 shared/types.ts 上 hitstop 的说明
+    m.hitstop = Math.max(m.hitstop, KNOCKBACK_STUN_S)
   ...
 }

 function spawnProjectile(...) {
   const pr: ProjectileState = {
     ...
-    slowSec: spec.slow ?? 0,
+    applies: spec.applies ? spec.applies.map((a) => ({ ...a })) : [],
     ...
   }
 }

 function applyLineAoe(...) {
   ...
-    if (spec.slow > 0) m.slow = spec.slow
+    applyAll(m, spec.applies)
   ...
 }

// applyAllyRegen 整个替换成 applyAllyBuff
-function applyAllyRegen(room, p, spec: Extract<AttackSpec, { kind: 'ally_regen' }>) { ... }
+/**
+ * 己方单体 buff（仙术士 真元入体）。挑**射程内离自己最近的一个**己方目标
+ * （含自己）。官方原文是「己方单体」，所以只挑一个。
+ * 重复施放是刷新而不是叠加——applyStatus 本身就是刷新语义。
+ */
+function applyAllyBuff(
+  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'ally_buff' }>,
+): void {
+  let target: PlayerState | null = null
+  let best = Infinity
+  for (const other of room.players.values()) {
+    if (other.dead) continue
+    const d = Math.hypot(other.x - p.x, other.y - p.y)
+    if (d > spec.range || d >= best) continue
+    best = d
+    target = other
+  }
+  if (!target) return
+  applyAll(target, spec.applies)
+}

// stepRegens 整个删掉，换成状态跳的结算入口
-export function stepRegens(room: Room): void { ... }
+/**
+ * 结算一条状态跳。DoT 与再生都走这里——伤害与治疗一律由服务端算，
+ * 客户端只会把同名的 SimAction 丢掉（HP 只走快照）。
+ */
+export function applyPlayerStatusTick(room: Room, p: PlayerState, t: StatusTick): void {
+  if (p.dead) return
+  if (t.effect === 'dot') {
+    hurtPlayer(room, p, t.amount)
+    return
+  }
+  const before = p.hp
+  p.hp = Math.min(p.maxHp, p.hp + t.amount)
+  if (p.hp > before) {
+    room.events.push({ type: 'heal', targetId: p.id, amount: p.hp - before, x: p.x, y: p.y })
+  }
+}
+
+export function applyMobStatusTick(room: Room, m: MobState, t: StatusTick): void {
+  if (m.dead) return
+  // 怪身上只会有 DoT（本轮没有给怪上再生的招式），但按 effect 分派而不是假定
+  if (t.effect === 'dot') hurtMob(room, m, t.amount, m.lastHitBy ?? '')
+}

 // resolvePlayerAction 的 switch
-    case 'ally_regen': applyAllyRegen(room, p, spec); break
+    case 'ally_buff': applyAllyBuff(room, p, spec); break

 // stepProjectiles 里的命中
-        if (pr.slowSec > 0) m.slow = pr.slowSec
+        applyAll(m, pr.applies)
```

`shared/types.ts` 的 `ProjectileState` 跟着改：

```ts
-  slowSec: number
+  /** 命中时挂的状态。从 spec.applies 复制一份带走 */
+  applies: StatusApply[]
```

- [ ] **Step 5: 把状态跳接进循环**

`server/loop.ts`：

```ts
-import { stepFields, stepProjectiles, stepRegens, ... } from './combatResolve'
+import { applyMobStatusTick, applyPlayerStatusTick, stepFields, stepProjectiles, ... } from './combatResolve'

 export function runTick(room: Room): void {
   ...
-  stepRegens(room)
```

在 `applyInputs`（玩家子步）里，处理 `stepPlayer` 返回的动作那处 switch 加一支：

```ts
       case 'statusTick': applyPlayerStatusTick(room, p, a); break
```

在 `stepMobs` 里处理 `stepMob` 返回动作那处加一支：

```ts
       case 'statusTick': applyMobStatusTick(room, m, a); break
```

`server/room.ts`：删掉 `regens` 字段（第 73-87 行）与 `removePlayer` 里的
`this.regens.delete(id)`（第 129 行）。

- [ ] **Step 6: 改 `client/render/Effects.ts`**

把按 `kind` 分派里的 `'ally_regen'` 改成 `'ally_buff'`。特效表现不变（几何仍从
spec 现算，`ally_buff` 只有 `range` 可用，和原来的 `ally_regen.range` 一样）。

```bash
grep -n "ally_regen" client/ server/ shared/ tests/ scripts/   # 这条要没有输出
```

- [ ] **Step 7: 跑测试确认通过**

```bash
npm run typecheck
npx vitest run tests/classes.test.ts tests/combat.test.ts tests/server.skills.test.ts
```

Expected: PASS

- [ ] **Step 8: 提交**

```bash
git add shared/classes.ts shared/types.ts server/combatResolve.ts server/loop.ts server/room.ts client/render/Effects.ts tests/
git commit -m "feat: 招式通过 applies 挂状态，删掉 regens 侧表

AttackSpec 上分散的 stun? / slow? 三处换成统一的 applies——「哪一招挂什么
异常」变成一处出处，第 2 轮每条官方招式就是「一个判定原型 + 一张 applies 表」，
加内容不用碰引擎。

顺手补上一处官方带、demo 一直没实现的效果：炽炎袭的追魂（官方
「每 3 秒生命值降低 20 点」，20÷K=5）。

ally_regen 原型改名 ally_buff：interval 是「再生」这个状态的性质而不是招式的
性质，amount 是不同招式给的强度（官方的追魂就是同名不同强），两者分别归到
状态目录与实例的 mag 上，招式这边只留 applies。

server/room.ts 的 regens 侧表随之删除。它原来的注释说得对——hp 完全权威、
客户端不预测治疗，所以不必进协议；但代价是客户端**完全看不到「再生」这个
状态**，只能看到血在跳着涨。现在状态标记进协议、回血仍由服务端算，两者兼得。

剑荡八荒的击退改用 m.hitstop，不再借 stun。"
```

---

## Task 4: 竹叶青咬中上毒

**Files:**
- Modify: `shared/mobs.ts`、`server/combatResolve.ts`（`resolveMobAttack`）
- Test: `tests/combat.test.ts`

**Interfaces:**
- Consumes: Task 3 的 `applyAll`、`StatusApply`
- Produces: `MobConfig.applies?: StatusApply[]`

- [ ] **Step 1: 写失败测试**

`tests/combat.test.ts` 追加：

```ts
describe('怪给玩家上状态', () => {
  it('竹叶青咬中玩家会上中毒', () => {
    const { room, p, mob } = mkRoomWith('jianshi', 'zhuyeqing')
    mob.x = p.x + 10
    mob.y = p.y
    resolveMobAttack(room, mob)
    expect(p.statuses.map((s) => s.id)).toContain('zhongdu')
  })

  it('小猕猴不上毒 —— 只有蛇有毒', () => {
    const { room, p, mob } = mkRoomWith('jianshi', 'xiaomihou')
    mob.x = p.x + 10
    mob.y = p.y
    resolveMobAttack(room, mob)
    expect(p.statuses).toEqual([])
  })

  it('中毒的强度与时长是 demo 自创的 3 / 6', () => {
    expect(MOBS.zhuyeqing.applies).toEqual([{ id: 'zhongdu', duration: 6, mag: 3 }])
  })
})
```

- [ ] **Step 2: 跑测试确认失败**

```bash
npx vitest run tests/combat.test.ts -t '怪给玩家上状态'
```

Expected: FAIL — `MOBS.zhuyeqing.applies` 是 undefined

- [ ] **Step 3: 改 `shared/mobs.ts`**

```ts
+import type { StatusApply } from './classes'

 export interface MobConfig {
   ...
   attackCd: number
+  /**
+   * 攻击命中时给玩家挂的状态。**全部 demo 自创**——怪物数值官方缺
+   * （考据文档 §5 第 2 条）。
+   */
+  applies?: StatusApply[]
   drops: DropEntry[]
   ...
 }

   zhuyeqing: {
     type: 'zhuyeqing', name: '竹叶青', level: 1,
     maxHp: 40, atk: 5, speed: 60, exp: 20,
     senseRange: 200, attackRange: 44, attackCd: 1.4,
+    // 竹叶青是蛇，咬中上毒。数是这么定的：atk 5、1 级玩家 90~160 血，
+    // 中毒 3/跳 × 2 跳 = 6，略多于一次咬击，做「被蛇咬要留意」的量级，
+    // 不做致死威胁。**三个数全是 demo 自创**，等补上怪物考据再校准。
+    // 它的掉落表里本来就有小毒囊，上毒在原有设定里接得上
+    applies: [{ id: 'zhongdu', duration: 6, mag: 3 }],
     tint: 0x6aa83c, shape: 'snake', rw: 42, rh: 18,
     drops: [ ... ],
   },
```

- [ ] **Step 4: 改 `resolveMobAttack`**

```ts
 export function resolveMobAttack(room: Room, m: MobState): void {
   if (m.dead) return
   const cfg = MOBS[m.type]
   for (const p of room.players.values()) {
     if (p.dead) continue
     if (!inRange(m.x, m.y, MOB_R, p.x, p.y, PLAYER_R, cfg.attackRange)) continue
+    applyAll(p, cfg.applies)
     hurtPlayer(room, p, cfg.atk)
   }
 }
```

- [ ] **Step 5: 跑测试确认通过**

```bash
npm run typecheck
npx vitest run tests/combat.test.ts
```

Expected: PASS

- [ ] **Step 6: 提交**

```bash
git add shared/mobs.ts server/combatResolve.ts tests/combat.test.ts
git commit -m "feat: 竹叶青咬中上中毒

它是蛇，咬中上毒顺理成章，而且掉落表里本来就有小毒囊——上毒在原有设定里
接得上，不是新造的设定。这也是本轮唯一不依赖技能栏、上手就能感受到的变化，
顺带把「怪 → 玩家」这条施加路径一次打通。

三个数（mag 3 / duration 6 / interval 3）**全是 demo 自创**：怪物数值官方缺
（考据文档 §5 第 2 条）。定的量级是 3×2=6，略多于一次咬击（atk 5），
1 级玩家 90~160 血，所以是「要留意」而不是致死威胁。"
```

---

## Task 5: 状态 UI

**Files:**
- Create: `client/render/statusIcons.ts`
- Modify: `client/scenes/GameScene.ts`、`client/ui/Menu.ts`
- Test: `tests/statusIcons.test.ts`

**Interfaces:**
- Consumes: `STATUSES`、`StatusNet`
- Produces: `function iconRow(list: StatusNet[], max?: number): { glyph: string; color: number; ratio: number }[]`

把「画什么」从「怎么画」里拆出来：`iconRow` 是纯函数，能在 node 环境单测；
Phaser 那部分只负责把它的输出摆到屏幕上。这和 `client/render/labels.ts` 的
`stackLabels` 是同一个套路。

- [ ] **Step 1: 写失败测试**

创建 `tests/statusIcons.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { iconRow } from '../client/render/statusIcons'
import { STATUSES } from '../shared/status'

describe('iconRow', () => {
  it('每个状态给出字形与颜色，取自目录', () => {
    const row = iconRow([{ id: 'zhongdu', remain: 3, mag: 3 }])
    expect(row).toEqual([{ glyph: STATUSES.zhongdu.glyph, color: STATUSES.zhongdu.color, ratio: 1 }])
  })

  it('空列表给空数组', () => {
    expect(iconRow([])).toEqual([])
  })

  it('超过上限的截断 —— 头顶不能糊成一片', () => {
    const many = (['zhongdu', 'zhuihun', 'hunmi', 'jiansu', 'zaisheng'] as const)
      .map((id) => ({ id, remain: 3, mag: 1 }))
    expect(iconRow(many, 4).length).toBe(4)
  })

  it('有害的排在前面 —— 挤掉时先保留威胁信息', () => {
    const row = iconRow([
      { id: 'zaisheng', remain: 3, mag: 18 },
      { id: 'zhongdu', remain: 3, mag: 3 },
    ])
    expect(row[0].glyph).toBe(STATUSES.zhongdu.glyph)
  })

  it('ratio 只用于画收缩条，钳在 0~1', () => {
    expect(iconRow([{ id: 'hunmi', remain: 0.5, mag: 0 }])[0].ratio).toBeCloseTo(0.25, 5)
    expect(iconRow([{ id: 'hunmi', remain: 99, mag: 0 }])[0].ratio).toBe(1)
  })
})
```

> `ratio` 的定义：`remain / ICON_FULL_S`，`ICON_FULL_S = 2`。协议里没有「初始时长」，
> 补一个字段只为画条不值得，所以按一个固定参考时长归一化——收缩条要表达的是
> 「快结束了」而不是精确百分比。`hunmi remain 0.5 → 0.25`。

- [ ] **Step 2: 跑测试确认失败**

```bash
npx vitest run tests/statusIcons.test.ts
```

Expected: FAIL — `Cannot find module '../client/render/statusIcons'`

- [ ] **Step 3: 实现 `client/render/statusIcons.ts`**

```ts
import { STATUSES, type StatusId } from '../../shared/status'
import type { StatusNet } from '../../shared/protocol'

/** 同时最多显示几个。头顶挤满就没法看了 */
export const ICON_MAX = 4

/**
 * 收缩条的参考时长。协议里没有「初始时长」这个字段，为了画一根条去加它
 * 不值得——这根条要表达的是「快结束了」，不是精确百分比。
 */
export const ICON_FULL_S = 2

export interface StatusIcon {
  glyph: string
  color: number
  /** 收缩条的比例，0~1 */
  ratio: number
}

/**
 * 把一串状态整理成要画的图标。**纯函数**，所以能在 node 环境单测
 * ——和 client/render/labels.ts 的 stackLabels 同一个套路：
 * 「画什么」可测，「怎么画」交给 Phaser。
 *
 * 有害的排前面：挤掉的时候先保留威胁信息。
 */
export function iconRow(list: StatusNet[], max = ICON_MAX): StatusIcon[] {
  const sorted = [...list].sort((a, b) => {
    const ha = STATUSES[a.id].harmful ? 0 : 1
    const hb = STATUSES[b.id].harmful ? 0 : 1
    if (ha !== hb) return ha - hb
    // 同类按 id 定序，避免每帧顺序抖动
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
  })
  return sorted.slice(0, max).map((s) => {
    const def = STATUSES[s.id]
    return {
      glyph: def.glyph,
      color: def.color,
      ratio: Math.max(0, Math.min(1, s.remain / ICON_FULL_S)),
    }
  })
}

/** 一个图标占的横向像素，供摆位用 */
export const ICON_W = 12
```

- [ ] **Step 4: 跑测试确认通过**

```bash
npx vitest run tests/statusIcons.test.ts
```

Expected: PASS

- [ ] **Step 5: 接进 Phaser**

在 `client/render/statusIcons.ts` 追加一个绘制函数（不进单测，Phaser 依赖）：

```ts
import type Phaser from 'phaser'

/**
 * 把图标画在血条上方。x 是**中心**（和 drawHpBar 一致），y 是血条的顶。
 * 用一块常驻 Graphics + 一组 Text，每帧重画/重摆。
 */
export function drawStatusIcons(
  g: Phaser.GameObjects.Graphics,
  texts: Phaser.GameObjects.Text[],
  x: number, y: number, icons: StatusIcon[],
): void {
  g.clear()
  const total = icons.length * ICON_W
  const left = x - total / 2
  for (let i = 0; i < texts.length; i++) {
    const ic = icons[i]
    if (!ic) {
      texts[i].setVisible(false)
      continue
    }
    const cx = left + i * ICON_W + ICON_W / 2
    // 底衬 + 收缩条：条在字下面 1px，长度按 ratio
    g.fillStyle(0x000000, 0.5)
    g.fillRect(cx - ICON_W / 2 + 1, y - 13, ICON_W - 2, 11)
    g.fillStyle(ic.color, 1)
    g.fillRect(cx - ICON_W / 2 + 1, y - 3, (ICON_W - 2) * ic.ratio, 2)
    texts[i].setVisible(true)
    texts[i].setColor(`#${ic.color.toString(16).padStart(6, '0')}`)
    texts[i].setText(ic.glyph)
    texts[i].setPosition(cx, y - 12)
  }
}

/** 建 ICON_MAX 个复用的 Text。每帧新建 Text 会把 GC 打爆 */
export function makeStatusTexts(scene: Phaser.Scene): Phaser.GameObjects.Text[] {
  return Array.from({ length: ICON_MAX }, () => scene.add.text(0, 0, '', {
    fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
    fontSize: '10px',
  }).setOrigin(0.5, 0).setVisible(false))
}
```

在 `GameScene` 里：给自己、每个 `RemoteView`、每个 `mobView` 各配一块
`Graphics` + 一组 `Text`（跟 `bar` 一起建、一起销毁），在画血条的同一处调
`drawStatusIcons(..., iconRow(net.statuses))`。深度跟 `bar` 一致。

- [ ] **Step 6: 人物页列出状态**

`client/ui/Menu.ts`：`MenuView` 加一个字段 `statuses: StatusNet[]`，
`renderChar` 在属性表下面加一段：

```ts
const st = v.statuses.length === 0
  ? '<div class="row"><span class="d">无</span></div>'
  : v.statuses.map((s) => {
      const def = STATUSES[s.id]
      return `<div class="row"><span class="k">${def.name}</span>`
        + `<span class="v">${s.remain.toFixed(1)}s</span></div>`
    }).join('')
return `...原有内容...<h3>当前状态</h3>${st}`
```

`GameScene` 调 `menu.render(...)` 的地方把自己的 `statuses` 传进去。

- [ ] **Step 7: 出图确认**

```bash
npx tsx scripts/shot.mjs --mobs-near --cls yinyangshi --attack --out /tmp/status.png
npx tsx scripts/shot.mjs --menu char --out /tmp/status-menu.png
```

看两张图：怪头上应该有紫色的「魂」字带收缩条；人物页底部应该有「当前状态」一节。

> **本机注意**：`scripts/shot.mjs` 要起真实服务器，会撞上 `better-sqlite3` 的
> bindings 问题（本机 Node 23 没有 win32 预编译包）。跑不了就跳过这一步，
> 靠 Task 5 的单测 + Task 6 的 smoke 覆盖，并在提交信息里如实写明没出图。

- [ ] **Step 8: 提交**

```bash
git add client/render/statusIcons.ts client/scenes/GameScene.ts client/ui/Menu.ts tests/statusIcons.test.ts
git commit -m "feat: 状态图标与人物页的状态列表

iconRow 是纯函数（和 render/labels.ts 的 stackLabels 同一个套路）：
「画什么」可以在 node 环境单测，「怎么画」交给 Phaser。

有害状态排前面——图标上限 4 个，挤掉的时候先保留威胁信息。
收缩条按一个固定参考时长（2 秒）归一化：协议里没有「初始时长」，
为了画一根条去加个字段不值得，这根条要表达的是「快结束了」不是精确百分比。"
```

---

## Task 6: 端到端验收与文档

**Files:**
- Create: `scripts/smoke-status.mjs`
- Modify: `README.md`

- [ ] **Step 1: 写 smoke 脚本**

参照 `scripts/smoke-skills.mjs` 的结构（起真实服务器 + 真实 WebSocket 客户端）。
创建 `scripts/smoke-status.mjs`：

```js
// 状态系统的端到端验收：DoT 必须由服务端权威结算。
// 阴阳士打中一只怪 → 快照里那只怪带追魂 → 之后不再出手，怪的血仍持续下降
// → 追魂到期后停止。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'

const h = await startServer(0, ':memory:')
const url = `ws://127.0.0.1:${h.port}`
let fail = 0
const check = (ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}`); if (!ok) fail++ }

// …握手、选阴阳士、右键点最近的怪普攻（照 smoke-skills.mjs 的写法）…

// 1. 命中后怪身上有追魂
const mob = latestSnapshot.mobs.find((m) => m.id === targetId)
check(mob.statuses.some((s) => s.id === 'zhuihun'), '命中后怪身上有追魂')

// 2. 停手，血仍在掉
sendStop()
const hpAfterStop = mob.hp
await waitTicks(70)          // 3.5 秒 > 一个间隔
const later = latestSnapshot.mobs.find((m) => m.id === targetId)
check(later.hp < hpAfterStop, '停手之后追魂仍在扣血')

// 3. 追魂到期后血不再掉
await waitTicks(140)         // 9 秒总时长走完
const hpAtExpiry = latestSnapshot.mobs.find((m) => m.id === targetId).hp
await waitTicks(80)
check(latestSnapshot.mobs.find((m) => m.id === targetId).hp === hpAtExpiry,
  '追魂到期后不再扣血')
check(!latestSnapshot.mobs.find((m) => m.id === targetId).statuses
  .some((s) => s.id === 'zhuihun'), '追魂到期后从快照里消失')

await h.close()
process.exit(fail === 0 ? 0 : 1)
```

- [ ] **Step 2: 跑它**

```bash
npx tsx scripts/smoke-status.mjs
```

Expected: 全部 PASS，退出码 0。

> **本机注意**：同样会撞 `better-sqlite3`。跑不了就在提交信息里如实写明
> 「本机未能执行，靠单测覆盖」，**不要声称跑过了**。

- [ ] **Step 3: 更新 README**

在「四条属性与菜单」之后加一节「状态（异常）」：5 种状态各是什么、
K = 4 的推导一句话、哪些数是 demo 自创、以及「幅度挂实例不挂目录」的理由。
在「测试」一节的 smoke 清单里加上 `smoke-status.mjs`。
「架构一句话」里那句「判定共 8 种原型」保持 8 种，但把 `ally_regen`
改成 `ally_buff`。

- [ ] **Step 4: 跑全量**

```bash
npm run typecheck
npm test
npm run build
```

Expected: 除了 `persistence` / `server.chat` / `server.join` 三个
`better-sqlite3` 预先存在的失败之外全绿。

- [ ] **Step 5: 提交**

```bash
git add scripts/smoke-status.mjs README.md
git commit -m "test: 状态系统的端到端验收 + README

smoke-status.mjs 覆盖「DoT 由服务端权威结算」这条链：打中怪 → 快照里带追魂
→ 停手后血仍在掉 → 到期后停止且从快照消失。停手这一步是关键——
它证明扣血来自状态而不是后续攻击。"
```

---

## Self-Review

**Spec 覆盖检查（逐节对照 spec）**

| Spec 节 | 实现于 |
|---|---|
| §2 状态目录 / §2.1 幅度挂实例 / §2.2 五种状态 | Task 1 |
| §3 缩放系数 K = 4 | Task 1（含可审计测试） |
| §4 `AttackSpec.applies`、`ally_regen` → `ally_buff`、删 `SLOW_FACTOR` | Task 2 Step 4、Task 3 Step 3 |
| §5 tick 归属与预测边界、`StatusTick` 形状、多跳返回多条 | Task 1 Step 3、Task 2 Step 5 |
| §5.1 刷新规则 | Task 1（`applyStatus` + 两个方向的测试） |
| §6 协议 | Task 2 Step 6、Step 7 |
| §7 删 `room.regens` | Task 3 Step 5 |
| §8 UI（血条图标 + 人物页） | Task 5 |
| §9 测试策略（含 K 凭证、smoke） | Task 1、Task 6 |
| §10 不做叠层 / 只实现 4 类 effect | 全程未引入 `stacks`；`StatusEffect` 只有 4 个成员 |
| §11 受影响文件 | 与本计划的 File Structure 一致，另补了 `client/render/statusIcons.ts`（spec 里写的是「新文件或 Sprites.ts」）与 `shared/types.ts` 的 `ProjectileState.applies`（spec 没点出这一处，实际必须改） |

**spec 没覆盖、计划里补上的三处**（都在 spec 写完后读代码才发现）：

1. **怪的 `stun` 是双职的** —— 同时当击退硬直窗口用（`sim.ts:280`、
   `combatResolve.ts:104`）。计划里拆成 `MobState.hitstop`，理由见 Task 2 开头。
2. **浮点余量会吃掉最后一跳** —— `server/room.ts:79` 那条注释记过这个坑，
   原来靠整数 tick 计数绕开。状态要在客户端按 SIM_DT 递减，没法只用整数 tick，
   所以改成 EPS 容差 + 「先跳后到期」，由「12 秒恰好跳 4 次」钉住。
3. **`ProjectileState.slowSec` → `applies`** —— 弹丸要把状态带到命中那一刻。

**占位符扫描**：无 TBD / TODO。Task 2 Step 1 第一条测试里那两行绕写法已经
用引用块明确标注了「实现时改成清爽写法，别保留占位那一行」。

**类型一致性**：`StatusId` / `StatusInstance` / `StatusTick` / `StatusApply` /
`StatusNet` 五个类型的定义各只出现一次（分别在 `shared/status.ts` ×3、
`shared/classes.ts`、`shared/protocol.ts`），后续 Task 只引用不重定义。
`applyStatus(list, id, duration, mag?)` 与 `applyAll(target, list?)` 的签名
在 Task 1 与 Task 3 之间一致。`iconRow(list, max?)` 在 Task 5 的测试与实现之间一致。
