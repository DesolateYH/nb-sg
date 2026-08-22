# 多招式 · 技能栏 · 按等级解锁 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 六职业从「1 普攻 + 1 技能」扩到「1 普攻 + 3~7 技能」（新增 28 招，共 35），键位 `1`~`7`，按等级解锁。

**Architecture:** `ClassConfig.moves: MoveDef[]` 按 level 升序，于是「已学」永远是数组前缀、槽位随升级永不移动。`skillsOf(cls, level)` 是纯函数所以**招式不进协议**；`skillCds` 是权威计时器所以进协议。`castTime` 从判定形状提到 `MoveDef`。

**Tech Stack:** TypeScript、Vitest（`environment: 'node'`，无 jsdom）、Phaser 3、WebSocket、better-sqlite3。

**Spec:** `docs/superpowers/specs/2026-08-22-multi-skill-bar-design.md`

## Global Constraints

- **数值出处**：官方数值只认 `docs/superpowers/reference/qq-sanguo-official-data.md`。demo 自创的必须注释标注「demo 自创」。
- **射程一律官方 × 0.8**：75→60、150→120、210→168、240→192、260→208、280→224、330→264。
- **DoT 与治疗量一律官方 ÷ K**，`K = STATUS_SCALE = 4`（`shared/status.ts`）：80→20、150→38、20→5、50→13、125→31、350→88、70→18。
- **官方公布过 CD 的 4 招必须用官方数**：霸王斧 18、神工鬼斧 12、惊雷裂地 9、狂雷七星剑 8。
- **`moves` 必须按 `level` 升序**，同级按官方资料站表内顺序。
- `shared/` 下不引用任何环境 API（无 `window` / `Date.now` / `Math.random`）。
- **客户端不预测伤害**。可预测的只有状态 `remain` 递减、移速修正、可行动判定、CD 递减。
- **老存档必须仍能读出来**：`has_skill` 列保留、`save` 写常量 `0`、`load` 不读。
- 提交信息用中文，句式跟随现有 git log。每个 Task 结束提交一次。

---

## File Structure

| 文件 | 职责 |
|---|---|
| `shared/status.ts` | 目录加 6 个状态；`maxStacks` / `stacks`；`moveMulOf` 改成「减速取最小 × 加成取最大」 |
| `shared/classes.ts` | `MoveDef`、`moves`（35 招）、CD 档位、伤害倍率阶梯、`skillsOf`、`castTimeOf(cls, slot)`、`moveOf(cls, slot)` |
| `shared/types.ts` | `Command.cast.slot`；`PlayerState` 删 `hasSkill`、`skillCd` → `skillCds`；`FieldState.kind` |
| `shared/protocol.ts` | `StatusNet.stacks`；`SelfNet` 删 `hasSkill`、`skillCd` → `skillCds`；`cast` 的 slot 校验；删 `learn` 事件 |
| `shared/constants.ts` | `MAX_SKILL_SLOTS = 8` |
| `shared/items.ts` | 6 个 `mj_*` 的 kind 改 `material` |
| `shared/sim.ts` | 按槽位取 CD 与蓄气 |
| `server/combatResolve.ts` | 3 个新原型；按槽位取 spec；`stepFields` 按 kind 分派 |
| `server/net.ts` | 删「拾取秘籍解锁技能」 |
| `server/persistence.ts` | `SavedProfile` 删 `hasSkill`；`save` 写常量 0；`load` 不读 |
| `server/room.ts` / `server/loop.ts` | `skillCds` |
| `client/net/Reconciler.ts` | `skillCds` 与 `statuses` 整体覆盖 |
| `client/input/Keys.ts` | `KEY.slots`（Digit1~7）；`PREVENT` 推导要能吃数组 |
| `client/render/skillBar.ts` | **新增**：`skillBarSlots` 纯函数 + Phaser 绘制 |
| `client/ui/Hud.ts` | 技能栏；删 `hasSkill`；蓄气条按当前槽 |
| `client/ui/Menu.ts` | 技能页列全部招式 |
| `client/ui/skillInfo.ts` | 新原型说明；删 `OFFICIAL_MOVE`（并入 `MoveDef.official`） |
| `client/scenes/GameScene.ts` | 数字键 → `cast(slot)`；`aimingSlot`；升级时算新学到的招 |
| `tests/moves.test.ts` | **新增**：这一轮的核心守卫 |
| `tests/skillBar.test.ts` | **新增** |
| `scripts/smoke-moves.mjs` | **新增** |

---

## Task 1: 状态目录扩充 + 叠层 + `moveMulOf` 新规则

**Files:**
- Modify: `shared/status.ts`、`shared/protocol.ts`（`StatusNet.stacks`）、`server/loop.ts`（`statusNet`）、`client/net/Reconciler.ts`、`client/scenes/GameScene.ts`（两处构造 `StatusInstance` 的地方）
- Test: `tests/status.test.ts`

**Interfaces:**
- Consumes: 第 1 轮的 `StatusId` / `StatusInstance` / `applyStatus` / `tickStatuses` / `moveMulOf`
- Produces:
  - `StatusId` 增加 `'shehun' | 'zhisi' | 'zhuihunfengjian' | 'fuzu' | 'jiying' | 'xuanyun'`
  - `StatusDef.maxStacks?: number`（缺省 1）
  - `StatusInstance.stacks: number`
  - `StatusNet.stacks: number`
  - `moveMulOf(list)` 语义改为「减速取最小 × 加成取最大」

- [ ] **Step 1: 写失败测试**

在 `tests/status.test.ts` 追加：

```ts
describe('新增的六个状态', () => {
  it('摄魂 / 致死 / 追魂风箭是 DoT，缚足 / 疾影改移速，眩晕封动作', () => {
    expect(STATUSES.shehun.effect).toBe('dot')
    expect(STATUSES.zhisi.effect).toBe('dot')
    expect(STATUSES.zhuihunfengjian.effect).toBe('dot')
    expect(STATUSES.fuzu.effect).toBe('moveMul')
    expect(STATUSES.jiying.effect).toBe('moveMul')
    expect(STATUSES.xuanyun.effect).toBe('actionBlock')
  })

  it('疾影是唯一有益的移速状态，其余新状态都有害', () => {
    expect(STATUSES.jiying.harmful).toBe(false)
    for (const id of ['shehun', 'zhisi', 'zhuihunfengjian', 'fuzu', 'xuanyun'] as const) {
      expect(STATUSES[id].harmful, id).toBe(true)
    }
  })

  it('致死的每跳量 = 官方 50 ÷ K', () => {
    expect(scaleOfficial(50)).toBe(13)
  })

  it('只有追魂风箭能叠层，上限 10（官方明写）', () => {
    expect(STATUSES.zhuihunfengjian.maxStacks).toBe(10)
    for (const [id, def] of Object.entries(STATUSES)) {
      if (id === 'zhuihunfengjian') continue
      expect(def.maxStacks ?? 1, id).toBe(1)
    }
  })

  it('眩晕与昏迷是两个 id，因为官方是两个词 —— 图标上显示的是那个名字', () => {
    expect(STATUSES.xuanyun.name).toBe('眩晕')
    expect(STATUSES.hunmi.name).toBe('昏迷')
    expect(STATUSES.xuanyun.glyph).not.toBe(STATUSES.hunmi.glyph)
  })

  it('缚足与减速也是两个 id，同一个判据', () => {
    expect(STATUSES.fuzu.name).toBe('缚足')
    expect(STATUSES.jiansu.name).toBe('减速')
  })
})

describe('叠层', () => {
  it('首次施加是 1 层', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihunfengjian', 12, 5)
    expect(list[0].stacks).toBe(1)
  })

  it('重复命中涨层，涨到上限就不再涨', () => {
    const list: StatusInstance[] = []
    for (let i = 0; i < 15; i++) applyStatus(list, 'zhuihunfengjian', 12, 5)
    expect(list).toHaveLength(1)
    expect(list[0].stacks).toBe(10)
  })

  it('不能叠层的状态重复命中仍然是 1 层', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhongdu', 6, 3)
    applyStatus(list, 'zhongdu', 6, 3)
    expect(list[0].stacks).toBe(1)
  })

  it('DoT 每跳 = mag × stacks', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihunfengjian', 12, 5)
    applyStatus(list, 'zhuihunfengjian', 12, 5)
    applyStatus(list, 'zhuihunfengjian', 12, 5)
    expect(list[0].stacks).toBe(3)
    const ticks = tickStatuses(list, 3)
    expect(ticks).toHaveLength(1)
    expect(ticks[0].amount).toBe(15)
  })

  it('到期整条移除，不逐层衰减 —— 官方没写逐层掉，简单规则优先', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'zhuihunfengjian', 3, 5)
    applyStatus(list, 'zhuihunfengjian', 3, 5)
    tickStatuses(list, 3)
    expect(list).toHaveLength(0)
  })
})

describe('moveMulOf 的减速与加成', () => {
  it('两个减速取更狠的那个', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'jiansu', 5, 0.5)
    applyStatus(list, 'fuzu', 5, 0.25)
    expect(moveMulOf(list)).toBe(0.25)
  })

  it('两个加成取更强的那个 —— 原来取最小值，这是第 1 轮的缺陷', () => {
    const list: StatusInstance[] = [
      { id: 'jiying', remain: 5, mag: 1.15, acc: 0, stacks: 1 },
      { id: 'jiying', remain: 5, mag: 1.4, acc: 0, stacks: 1 },
    ]
    expect(moveMulOf(list)).toBe(1.4)
  })

  it('一慢一快相乘', () => {
    const list: StatusInstance[] = []
    applyStatus(list, 'fuzu', 5, 0.5)
    applyStatus(list, 'jiying', 5, 1.2)
    expect(moveMulOf(list)).toBeCloseTo(0.6, 6)
  })

  it('什么都没有还是 1', () => {
    expect(moveMulOf([])).toBe(1)
  })
})
```

同时把 `tests/status.test.ts` 里现有那些手写 `StatusInstance` 字面量都补上 `stacks: 1`
（`applyStatus` 那条 `toEqual([{ id: 'hunmi', remain: 2, mag: 0, acc: 0 }])` 要变成
带 `stacks: 1`；`moveMulOf` 两个减速那条的字面量同理）。

- [ ] **Step 2: 跑测试确认失败**

```bash
npx vitest run tests/status.test.ts
```

Expected: FAIL —— `STATUSES.shehun` 是 undefined、`stacks` 不存在

- [ ] **Step 3: 改 `shared/status.ts`**

```ts
// StatusId 加六个
export type StatusId =
  | 'zhuihun' | 'hunmi' | 'jiansu' | 'zaisheng' | 'zhongdu'
  | 'shehun' | 'zhisi' | 'zhuihunfengjian' | 'fuzu' | 'jiying' | 'xuanyun'

export interface StatusDef {
  name: string
  glyph: string
  color: number
  harmful: boolean
  effect: StatusEffect
  interval?: number
  /**
   * 叠层上限，缺省 1（不可叠）。目前只有追魂风箭能叠——
   * 官方明写「最大叠 10 层」，别的官方状态都没给层数上限。
   */
  maxStacks?: number
}

// STATUSES 追加六条
  // 官方唤灵「摄魂（持续伤害）」。每跳量官方未公布，取 5（与追魂最弱那档同级），**demo 自创**
  shehun: { name: '摄魂', glyph: '摄', color: 0xf0c94b, harmful: true, effect: 'dot', interval: 3 },
  // 官方阴阳士幻剑离火「致死 −50/3s，无视防御」。50 ÷ K = 13。
  // 「无视防御」当前无从实现——还没有防御系统，第 3 轮补
  zhisi: { name: '致死', glyph: '死', color: 0xd94f4f, harmful: true, effect: 'dot', interval: 3 },
  // 官方游侠旋风箭「追魂风箭，最大叠 10 层」。每跳量官方未公布，取 5，**demo 自创**
  zhuihunfengjian: {
    name: '追魂风箭', glyph: '风', color: 0xcfd8c4, harmful: true,
    effect: 'dot', interval: 3, maxStacks: 10,
  },
  // 官方「缚足（移动 −50）」。**与「减速」是两个不同的官方名字**，所以是两个 id：
  // 玩家在头顶图标上看到的是那个名字，合并会显示错的字
  fuzu: { name: '缚足', glyph: '缚', color: 0x6a7fd4, harmful: true, effect: 'moveMul' },
  // 官方仙术士燕行术「疾影（移动 +15）」。原作的「+15」是移动力点数，
  // demo 用的是移速乘数，没有换算关系，所以 1.15 是 **demo 自创**
  jiying: { name: '疾影', glyph: '疾', color: 0x7bf5a8, harmful: false, effect: 'moveMul' },
  // 官方游侠旋箭阵「敌人触碰后眩晕」。机械效果与昏迷相同，但官方是两个词，
  // 判据同缚足 vs 减速
  xuanyun: { name: '眩晕', glyph: '眩', color: 0xe8a13a, harmful: true, effect: 'actionBlock' },
```

```ts
export interface StatusInstance {
  id: StatusId
  remain: number
  mag: number
  acc: number
  /** 层数。DoT 每跳 = mag × stacks。上限见 StatusDef.maxStacks */
  stacks: number
}
```

`applyStatus` 加叠层：

```ts
export function applyStatus(
  list: StatusInstance[], id: StatusId, duration: number, mag = 0,
): void {
  const cur = list.find((s) => s.id === id)
  if (cur) {
    cur.mag = mag
    cur.remain = Math.max(cur.remain, duration)
    // 叠层：涨到上限就不再涨。到期是整条移除，不逐层衰减——
    // 官方没写逐层掉，简单规则优先
    cur.stacks = Math.min(cur.stacks + 1, STATUSES[id].maxStacks ?? 1)
    return
  }
  list.push({ id, remain: duration, mag, acc: 0, stacks: 1 })
}
```

`tickStatuses` 的 amount 乘层数：

```ts
        ticks.push({
          id: inst.id,
          effect: def.effect as 'dot' | 'regen',
          amount: inst.mag * inst.stacks,
        })
```

`moveMulOf` 换实现：

```ts
/**
 * 移速乘数 = 最狠的减速 × 最强的加成。
 *
 * 第 1 轮写的是「一律取最小值」，那时候只有减速。加入疾影（移速**加成**）
 * 之后就错了：两个疾影会取较小的那个，而「最强」应该是较大的。
 *
 * 减速之间取最强（最小）而不是相乘：官方没给合并规则，相乘会让两个 −50
 * 叠成 −75、三个叠成 −87.5，很快就动不了了。加成之间同理取最强（最大）。
 * 一慢一快则相乘——它们是两个方向的效果，不该互相吞掉。
 */
export function moveMulOf(list: StatusInstance[]): number {
  let slow = 1
  let haste = 1
  for (const s of list) {
    if (STATUSES[s.id].effect !== 'moveMul') continue
    if (s.mag < 1 && s.mag < slow) slow = s.mag
    if (s.mag > 1 && s.mag > haste) haste = s.mag
  }
  return slow * haste
}
```

- [ ] **Step 4: 协议与四个构造点加 `stacks`**

`shared/protocol.ts`：

```ts
 export interface StatusNet {
   id: StatusId
   remain: number
   mag: number
+  /** 层数。只有追魂风箭会大于 1；第 1 轮 spec §10 备案过这次协议变更 */
+  stacks: number
 }
```

`server/loop.ts` 的 `statusNet`：

```ts
-  return { id: s.id, remain: Math.round(s.remain * 100) / 100, mag: s.mag }
+  return { id: s.id, remain: Math.round(s.remain * 100) / 100, mag: s.mag, stacks: s.stacks }
```

`client/net/Reconciler.ts`（`{ ...s, acc: 0 }` 已经把 `stacks` 带过来了，不用改）
与 `client/scenes/GameScene.ts` 里 `net.statuses.map((s) => ({ ...s, acc: 0 }))`
同理不用改 —— 展开运算符会把新字段一起带上。**但要确认这两处确实是展开而不是逐字段列举**。

```bash
grep -n "acc: 0" client/
```

- [ ] **Step 5: 跑测试确认通过**

```bash
npm run typecheck
npx vitest run tests/status.test.ts tests/statusIcons.test.ts tests/reconciler.test.ts
```

Expected: PASS

- [ ] **Step 6: 提交**

```bash
git add shared/status.ts shared/protocol.ts server/loop.ts tests/status.test.ts
git commit -m "feat: 状态目录扩到 11 种，加叠层，修 moveMulOf 的加成规则

六个新状态：摄魂、致死、追魂风箭（叠 10 层）、缚足、疾影、眩晕。

眩晕与昏迷、缚足与减速各自是两个 id，虽然机械效果一样——官方用了不同的词，
而玩家在头顶图标上看到的是那个名字，合并会显示错的字。

叠层：applyStatus 重复命中涨层、涨到上限停；DoT 每跳 = mag × stacks；
到期整条移除不逐层衰减（官方没写逐层掉，简单规则优先）。
StatusNet 加 stacks —— 这就是第 1 轮 spec §10 备案过的那次协议变更。

**修第 1 轮的一个真缺陷**：moveMulOf 原来一律取最小值，那时候只有减速。
加入疾影（移速加成）之后就错了，两个疾影会取较小的那个。
改成「减速取最强(最小) × 加成取最强(最大)」，一慢一快相乘。"
```

---

## Task 2: 三个新判定原型

**Files:**
- Modify: `shared/classes.ts`（`AttackSpec` 加三个成员）、`shared/types.ts`（`FieldState.kind`）、`server/combatResolve.ts`
- Test: `tests/server.skills.test.ts`

**Interfaces:**
- Consumes: Task 1 的 `applyStatus`、`StatusApply`
- Produces:
  - `{ kind: 'ally_heal'; range: number; heal: number }`
  - `{ kind: 'dispel'; radius: number }`
  - `{ kind: 'trap_field'; range: number; radius: number; applies: StatusApply[]; duration: number }`
  - `FieldState.kind: 'arrow' | 'trap'`

这一步**纯加法**：三个新原型加进联合类型，没有招式在用，现有测试全绿。

- [ ] **Step 1: 写失败测试**

在 `tests/server.skills.test.ts` 追加：

```ts
describe('ally_heal（己方单体瞬回）', () => {
  it('给射程内最近的己方回血，只回一个', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    const b = newPlayer('b', '乙', 'haojie', room.map)
    a.hp = 10
    b.hp = 10
    b.x = a.x + 60
    b.y = a.y
    room.addPlayer(a, ctx('a'))
    room.addPlayer(b, ctx('b'))
    applyAllyHeal(room, a, { kind: 'ally_heal', range: 208, heal: 31 })
    expect(a.hp).toBe(41)
    expect(b.hp).toBe(10)
  })

  it('不超过上限，并发一条 heal 事件', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    a.hp = a.maxHp - 5
    room.addPlayer(a, ctx('a'))
    applyAllyHeal(room, a, { kind: 'ally_heal', range: 208, heal: 88 })
    expect(a.hp).toBe(a.maxHp)
    expect(room.events.filter((e) => e.type === 'heal')).toHaveLength(1)
  })

  it('射程外挑不上', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    const b = newPlayer('b', '乙', 'haojie', room.map)
    a.hp = a.maxHp     // 自己满血，让最近的候选只剩远处的乙
    b.hp = 10
    b.x = a.x + 900
    b.y = a.y
    room.addPlayer(a, ctx('a'))
    room.addPlayer(b, ctx('b'))
    applyAllyHeal(room, a, { kind: 'ally_heal', range: 208, heal: 31 })
    expect(b.hp).toBe(10)
  })
})

describe('dispel（太极清灵术）', () => {
  it('清掉范围内己方的不利状态，留下有益的', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    room.addPlayer(a, ctx('a'))
    applyStatus(a.statuses, 'zhongdu', 6, 3)      // 有害
    applyStatus(a.statuses, 'fuzu', 5, 0.5)       // 有害
    applyStatus(a.statuses, 'zaisheng', 12, 18)   // 有益
    applyDispel(room, a, { kind: 'dispel', radius: 336 })
    expect(a.statuses.map((s) => s.id)).toEqual(['zaisheng'])
  })

  it('范围外的队友不受影响', () => {
    const room = new Room()
    const a = newPlayer('a', '甲', 'xianshushi', room.map)
    const b = newPlayer('b', '乙', 'haojie', room.map)
    b.x = a.x + 900
    b.y = a.y
    room.addPlayer(a, ctx('a'))
    room.addPlayer(b, ctx('b'))
    applyStatus(b.statuses, 'zhongdu', 6, 3)
    applyDispel(room, a, { kind: 'dispel', radius: 336 })
    expect(b.statuses.map((s) => s.id)).toEqual(['zhongdu'])
  })
})

describe('trap_field（旋箭阵）', () => {
  const spec = {
    kind: 'trap_field' as const, range: 264, radius: 70,
    applies: [{ id: 'xuanyun' as const, duration: 2 }], duration: 12,
  }

  it('放下来是一座 trap 阵法，不带伤害', () => {
    const { room, p } = setup('youxia')
    placeTrapField(room, p, spec, p.x + 100, p.y)
    const f = [...room.fields.values()][0]
    expect(f.kind).toBe('trap')
    expect(f.damage).toBe(0)
  })

  it('敌人触碰即眩晕，阵法立刻消失（官方明文）', () => {
    const { room, p, m } = setup('youxia')
    placeTrapField(room, p, spec, m.x, m.y)
    expect(room.fields.size).toBe(1)
    stepFields(room)
    expect(m.statuses.map((s) => s.id)).toContain('xuanyun')
    expect(room.fields.size).toBe(0)
  })

  it('没人踩就一直等到 duration 走完', () => {
    const { room, p } = setup('youxia')
    // 放到没有怪的空地
    placeTrapField(room, p, spec, room.map.spawnX, room.map.spawnY - 600)
    for (let i = 0; i < Math.ceil(spec.duration / TICK_DT) - 2; i++) stepFields(room)
    expect(room.fields.size).toBe(1)
    for (let i = 0; i < 4; i++) stepFields(room)
    expect(room.fields.size).toBe(0)
  })

  it('阵法互斥对两种阵法共同生效 —— 官方「召唤其他阵法会让该阵法消失」', () => {
    const { room, p } = setup('youxia')
    placeTrapField(room, p, spec, p.x + 100, p.y)
    const arrowSpec = CLASSES.youxia.moves[0].spec
    if (arrowSpec.kind !== 'arrow_field') throw new Error('应为 arrow_field')
    placeArrowFieldForTest(room, p, arrowSpec, p.x + 100, p.y)
    expect(room.fields.size).toBe(1)
    expect([...room.fields.values()][0].kind).toBe('arrow')
  })
})
```

> **注意**：最后一条用到 `CLASSES.youxia.moves[0]`，那是 Task 3 才有的。
> 实现 Task 2 时把这一条改成直接用字面量 spec（和上面 `spec` 常量同一个写法），
> Task 3 完成后再改回读 `moves[0]`。**或者**把这一条整条留到 Task 3 再加——
> 后者更干净，推荐后者。`placeArrowFieldForTest` 是 `placeArrowField` 的导出名，
> 见 Step 3。

- [ ] **Step 2: 跑测试确认失败**

```bash
npx vitest run tests/server.skills.test.ts
```

Expected: FAIL —— `applyAllyHeal` / `applyDispel` / `placeTrapField` 未定义

- [ ] **Step 3: 改 `shared/classes.ts` 的 `AttackSpec`**

```ts
  /**
   * 己方单体**瞬间**回复。仙术士回春术（官方回复力 125 → 31）与
   * 续命诀（350 → 88）用。挑射程内离自己最近的一个己方目标（含自己），
   * 与 ally_buff 同一套挑法。
   *
   * 与 ally_area 的区别：那个是群体瞬回，官方对应 40 级天降甘霖，本 demo 不实现。
   */
  | { kind: 'ally_heal'; range: number; heal: number }
  /**
   * 清除范围内己方的全部**不利**状态。仙术士 25 级太极清灵术用——
   * 官方原文「为本屏范围内己方清除不利异常状态」。
   * 「不利」查的是 StatusDef.harmful，那个字段是第 1 轮为这一招埋的。
   */
  | { kind: 'dispel'; radius: number }
  /**
   * 陷阱阵法：放在地上，敌人触碰即挂上 applies 里的状态，**阵法立刻消失**
   * （官方游侠旋箭阵原文）。与 arrow_field 的区别是「触碰即消耗」
   * 而不是「按 interval 自动攻击」。
   *
   * **不带伤害**：官方只写「眩晕」，没写伤害。所以没有 dmgMul / dmgType。
   */
  | { kind: 'trap_field'; range: number; radius: number; applies: StatusApply[]; duration: number }
```

- [ ] **Step 4: 改 `shared/types.ts` 的 `FieldState`**

```ts
 export interface FieldState {
   id: string
   ownerId: string
+  /**
+   * 阵法种类，决定 stepFields 怎么推进它：
+   * arrow 按 interval 自动攻击最近的怪；trap 被碰到就挂状态然后自己消失。
+   * **互斥规则对两种共同生效**（官方「召唤其他阵法会让该阵法消失」）。
+   */
+  kind: 'arrow' | 'trap'
   x: number
   y: number
   radius: number
+  /** trap 不带伤害，填 0 */
   damage: number
   cd: number
   cdMax: number
   ttl: number
+  /** trap 触碰时挂的状态。arrow 用不上，填空数组 */
+  applies: StatusApply[]
 }
```

- [ ] **Step 5: 改 `server/combatResolve.ts`**

```ts
+/**
+ * 己方单体瞬回。挑射程内离自己最近的一个己方目标（含自己）——
+ * 与 applyAllyBuff 同一套挑法，官方原文是「己方单体」。
+ */
+export function applyAllyHeal(
+  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'ally_heal' }>,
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
+  const before = target.hp
+  target.hp = Math.min(target.maxHp, target.hp + spec.heal)
+  if (target.hp > before) {
+    room.events.push({
+      type: 'heal', targetId: target.id,
+      amount: target.hp - before, x: target.x, y: target.y,
+    })
+  }
+}
+
+/**
+ * 清除范围内己方的不利状态。「不利」查 STATUSES[id].harmful ——
+ * 那个字段是第 1 轮专门为这一招埋下的。
+ */
+export function applyDispel(
+  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'dispel' }>,
+): void {
+  for (const other of room.players.values()) {
+    if (other.dead) continue
+    if (Math.hypot(other.x - p.x, other.y - p.y) > spec.radius) continue
+    other.statuses = other.statuses.filter((s) => !STATUSES[s.id].harmful)
+  }
+}
+
+/**
+ * 放一座陷阱阵法。落点与 arrow_field 一样必须由服务端夹回射程内。
+ * 阵法互斥（一人一座）对两种阵法共同生效。
+ */
+export function placeTrapField(
+  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'trap_field' }>,
+  tx?: number, ty?: number,
+): void {
+  for (const [id, f] of room.fields) {
+    if (f.ownerId === p.id) room.fields.delete(id)
+  }
+  const { x, y } = clampToRange(room, p, spec.range, tx, ty)
+  room.fields.set(room.nextFieldId(), {
+    id: room.nextFieldId(), ownerId: p.id, kind: 'trap',
+    x, y, radius: spec.radius,
+    damage: 0, cd: 0, cdMax: 0, ttl: spec.duration,
+    applies: spec.applies.map((a) => ({ ...a })),
+  })
+}
```

> **两个坑，实现时注意：**
> 1. 上面 `room.nextFieldId()` 被调了两次会拿到两个不同的 id。必须先存进变量：
>    `const id = room.nextFieldId()`，然后 `room.fields.set(id, { id, ... })`。
> 2. `clampToRange` 现在不存在——`applyGroundAoe` 与 `placeArrowField` 里各有一份
>    一模一样的「夹回射程 + 钳进地图」逻辑。**这一步把它抽成一个函数**，
>    三处共用。签名：
>    ```ts
>    function clampToRange(
>      room: Room, p: PlayerState, range: number, tx?: number, ty?: number,
>    ): { x: number; y: number }
>    ```
>    这是本轮唯一一处顺带重构，理由是第三个调用点出现了。

`placeArrowField` 要导出给测试用，并补上两个新字段：

```ts
-function placeArrowField(
+export function placeArrowField(
   ...
   const f: FieldState = {
     id,
     ownerId: p.id,
+    kind: 'arrow',
     ...
+    applies: [],
   }
```

`stepFields` 按 kind 分派：

```ts
 export function stepFields(room: Room): void {
   for (const [id, f] of [...room.fields]) {
     f.ttl -= TICK_DT
     if (f.ttl <= 0) {
       room.fields.delete(id)
       continue
     }
+    if (f.kind === 'trap') {
+      // 触碰即挂状态、阵法立刻消失（官方明文）。一次只吃一个踩上来的
+      for (const m of room.mobs.values()) {
+        if (m.dead) continue
+        if (!circlesOverlap(f.x, f.y, f.radius, m.x, m.y, MOB_R)) continue
+        applyAll(m, f.applies)
+        room.fields.delete(id)
+        break
+      }
+      continue
+    }
     f.cd = f.cd > TICK_DT ? f.cd - TICK_DT : 0
     ...
```

`resolvePlayerAction` 的 switch 加三支：

```ts
    case 'ally_heal': applyAllyHeal(room, p, spec); break
    case 'dispel': applyDispel(room, p, spec); break
    case 'trap_field': placeTrapField(room, p, spec, tx, ty); break
```

- [ ] **Step 6: 跑测试确认通过**

```bash
npm run typecheck
npx vitest run tests/server.skills.test.ts tests/classes.test.ts
```

Expected: PASS。`tests/classes.test.ts` 里 `rangeOf` 那个 switch 要补三个 case
（`ally_heal` → `spec.range`、`dispel` → `spec.radius`、`trap_field` → `spec.range`），
否则 TS 会因为 switch 不穷尽而报「函数缺少结尾返回语句」。

- [ ] **Step 7: 提交**

```bash
git add shared/classes.ts shared/types.ts server/combatResolve.ts tests/
git commit -m "feat: 三个新判定原型 —— 己方单体瞬回 / 驱散 / 陷阱阵法

ally_heal：回春术（官方回复力 125 → 31）与续命诀（350 → 88）。
与已有的 ally_area 区别开：那个是群体瞬回，官方对应 40 级天降甘霖，本 demo 不实现。

dispel：太极清灵术「为本屏范围内己方清除不利异常状态」。
「不利」查 StatusDef.harmful —— 那个字段是第 1 轮专门为这一招埋的。

trap_field：旋箭阵「敌人触碰后眩晕，同时阵法立刻消失」。不带伤害，
官方只写了眩晕。FieldState 加 kind 字段，stepFields 按 kind 分派；
阵法互斥（一人一座）对两种共同生效。

顺带抽出 clampToRange：applyGroundAoe 与 placeArrowField 里各有一份一模一样的
「夹回射程 + 钳进地图」，现在第三个调用点出现了，抽成一处。"
```

---

## Task 3: `MoveDef` 与 35 招招式表

**Files:**
- Modify: `shared/classes.ts`、`shared/constants.ts`
- Test: `tests/moves.test.ts`（新增）

**Interfaces:**
- Consumes: Task 1 的新状态 id，Task 2 的三个新原型
- Produces:
  - `interface MoveDef { name; level; cd; castTime; spec; official: { level; range: number | null } }`
  - `ClassConfig.attack: MoveDef`、`ClassConfig.moves: MoveDef[]`
  - `function skillsOf(cls: ClassId, level: number): MoveDef[]`
  - `function moveOf(cls: ClassId, slot: number): MoveDef | null`
  - `const MAX_SKILL_SLOTS = 8`（在 `shared/constants.ts`）

**这一步只加不删。** `moves` 与旧的 `skill` / `skillName` / `skillCd` / `attackName` / `manual`
**并存**，现有测试全绿。28 招的数据录入与它的守卫测试因此能单独过一道，
不和 Task 4 的大改混在一起。Task 4 紧接着删掉旧字段。

- [ ] **Step 1: 写失败测试**

创建 `tests/moves.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { CLASSES, CLASS_IDS, moveOf, skillsOf, type MoveDef } from '../shared/classes'
import { MAX_SKILL_SLOTS } from '../shared/constants'
import { STATUSES } from '../shared/status'

const RANGE_SCALE = 0.8

/** 「攻击距离」在每种判定原型里落在哪个字段上 */
function rangeOf(m: MoveDef): number | null {
  const s = m.spec
  switch (s.kind) {
    case 'targeted': return s.range
    case 'self_aoe': return s.radius
    case 'projectile': return s.maxRange
    case 'ground_aoe': return s.range
    case 'ally_area': return s.radius
    case 'line_aoe': return s.range
    case 'arrow_field': return s.range
    case 'ally_buff': return s.range
    case 'ally_heal': return s.range
    case 'trap_field': return s.range
    case 'dispel': return s.radius
  }
}

describe('moves 的结构不变量', () => {
  it('每个职业的 moves 按 level 升序 —— 技能栏槽位稳定的前提', () => {
    // 升序 ⇒ 「已学」是数组前缀 ⇒ 槽位随升级永不移动。
    // 不排序的话 filter 出来是稀疏子集，升级时槽位会前后错动
    for (const id of CLASS_IDS) {
      const lv = CLASSES[id].moves.map((m) => m.level)
      for (let i = 1; i < lv.length; i++) {
        expect(lv[i], `${id} moves[${i}]`).toBeGreaterThanOrEqual(lv[i - 1])
      }
    }
  })

  it('skillsOf 的输出恒等于 moves 的前缀', () => {
    for (const id of CLASS_IDS) {
      for (let lv = 1; lv <= 30; lv++) {
        const got = skillsOf(id, lv)
        expect(got, `${id} lv${lv}`).toEqual(CLASSES[id].moves.slice(0, got.length))
      }
    }
  })

  it('等级越高会的招不会变少', () => {
    for (const id of CLASS_IDS) {
      for (let lv = 2; lv <= 30; lv++) {
        expect(skillsOf(id, lv).length).toBeGreaterThanOrEqual(skillsOf(id, lv - 1).length)
      }
    }
  })

  it('没有职业超过 MAX_SKILL_SLOTS 格', () => {
    for (const id of CLASS_IDS) {
      expect(CLASSES[id].moves.length, id).toBeLessThanOrEqual(MAX_SKILL_SLOTS)
    }
  })

  it('招式总数 35，各职业 7/7/7/6/3/5', () => {
    expect(CLASS_IDS.map((id) => CLASSES[id].moves.length)).toEqual([7, 7, 7, 6, 3, 5])
    expect(CLASS_IDS.reduce((n, id) => n + CLASSES[id].moves.length, 0)).toBe(35)
  })

  it('同职业内招式名不重复，普攻也不和技能同名', () => {
    for (const id of CLASS_IDS) {
      const names = [CLASSES[id].attack.name, ...CLASSES[id].moves.map((m) => m.name)]
      expect(new Set(names).size, id).toBe(names.length)
    }
  })

  it('moveOf 越界返回 null', () => {
    expect(moveOf('jianshi', 0)).not.toBeNull()
    expect(moveOf('jianshi', -1)).toBeNull()
    expect(moveOf('jianshi', 99)).toBeNull()
    expect(moveOf('huanling', 3)).toBeNull()   // 唤灵只有 3 招
  })
})

describe('招式数值照官方校准', () => {
  it('每招的射程 = 官方距离 × 0.8', () => {
    for (const id of CLASS_IDS) {
      for (const m of [CLASSES[id].attack, ...CLASSES[id].moves]) {
        if (m.official.range === null) continue
        expect(rangeOf(m), `${id} ${m.name}`)
          .toBe(Math.round(m.official.range * RANGE_SCALE))
      }
    }
  })

  it('official.level 与 level 互相印证 —— 谁手改一边都会被抓', () => {
    for (const id of CLASS_IDS) {
      for (const m of CLASSES[id].moves) {
        expect(m.official.level, `${id} ${m.name}`).toBe(m.level)
      }
    }
  })

  it('官方公布过 CD 的那 4 招用的是官方数', () => {
    const official: Record<string, number> = {
      霸王斧: 18, 神工鬼斧: 12, 惊雷裂地: 9, 狂雷七星剑: 8,
    }
    let checked = 0
    for (const id of CLASS_IDS) {
      for (const m of CLASSES[id].moves) {
        if (!(m.name in official)) continue
        expect(m.cd, m.name).toBe(official[m.name])
        checked++
      }
    }
    expect(checked).toBe(4)
  })

  it('阴阳士每一招都要蓄气 —— 官方原文每条都写「需要较长的蓄气时间」', () => {
    for (const m of CLASSES.yinyangshi.moves) {
      expect(m.castTime, m.name).toBeGreaterThan(0)
    }
  })

  it('只有阴阳士与仙术士寒冰刺蓄气，别的职业不蓄气', () => {
    for (const id of CLASS_IDS) {
      if (id === 'yinyangshi') continue
      for (const m of CLASSES[id].moves) {
        if (m.name === '寒冰刺') {
          expect(m.castTime).toBeGreaterThan(0)
          continue
        }
        expect(m.castTime, `${id} ${m.name}`).toBe(0)
      }
    }
  })

  it('每招的 CD 都是正数，且不超过官方最长的那个 18 秒', () => {
    for (const id of CLASS_IDS) {
      for (const m of CLASSES[id].moves) {
        expect(m.cd, `${id} ${m.name}`).toBeGreaterThan(0)
        expect(m.cd, `${id} ${m.name}`).toBeLessThanOrEqual(18)
      }
    }
  })

  it('招式挂的状态 id 都在目录里', () => {
    for (const id of CLASS_IDS) {
      for (const m of [CLASSES[id].attack, ...CLASSES[id].moves]) {
        const applies = 'applies' in m.spec ? m.spec.applies : undefined
        for (const a of applies ?? []) {
          expect(STATUSES[a.id], `${id} ${m.name} ${a.id}`).toBeDefined()
        }
      }
    }
  })
})

describe('几条逐招的官方对照', () => {
  it('剑侍饮血剑舞的追魂 = 官方 −80 ÷ K = 20', () => {
    const m = CLASSES.jianshi.moves.find((m) => m.name === '饮血剑舞')!
    expect(m.spec.kind).toBe('targeted')
    if (m.spec.kind === 'targeted') {
      expect(m.spec.applies).toEqual([{ id: 'zhuihun', duration: 9, mag: 20 }])
    }
  })

  it('剑侍分光斩影的追魂 = 官方 −150 ÷ K = 38', () => {
    const m = CLASSES.jianshi.moves.find((m) => m.name === '分光斩影')!
    if (m.spec.kind === 'targeted') expect(m.spec.applies![0].mag).toBe(38)
  })

  it('金蛇狂舞是 25 级、330 → 264，法系最远', () => {
    const m = CLASSES.yinyangshi.moves.find((m) => m.name === '金蛇狂舞')!
    expect([m.level, m.official.range]).toEqual([25, 330])
    if (m.spec.kind === 'projectile') expect(m.spec.maxRange).toBe(264)
  })

  it('旋风箭挂的是能叠 10 层的追魂风箭', () => {
    const m = CLASSES.youxia.moves.find((m) => m.name === '旋风箭')!
    if (m.spec.kind === 'projectile') {
      expect(m.spec.applies![0].id).toBe('zhuihunfengjian')
    }
    expect(STATUSES.zhuihunfengjian.maxStacks).toBe(10)
  })

  it('唤灵的第一招是 5 级的灵脉结络 —— 1~4 级一招技能都没有', () => {
    expect(CLASSES.huanling.moves[0].name).toBe('灵脉结络')
    expect(CLASSES.huanling.moves[0].level).toBe(5)
    expect(skillsOf('huanling', 4)).toEqual([])
    expect(skillsOf('huanling', 5)).toHaveLength(1)
  })

  it('太极清灵术是 dispel，半径借天降甘霖那一档', () => {
    const m = CLASSES.xianshushi.moves.find((m) => m.name === '太极清灵术')!
    expect(m.spec.kind).toBe('dispel')
    // 官方「本屏范围内」没给数，借同为仙术士群体范围技的天降甘霖：420 × 0.8 = 336
    if (m.spec.kind === 'dispel') expect(m.spec.radius).toBe(336)
  })
})
```

- [ ] **Step 2: 跑测试确认失败**

```bash
npx vitest run tests/moves.test.ts
```

Expected: FAIL —— `moveOf` / `skillsOf` / `MAX_SKILL_SLOTS` 未定义

- [ ] **Step 3: 加 `MAX_SKILL_SLOTS`**

`shared/constants.ts`：

```ts
/**
 * 技能栏格子上限。当前最长的职业有 7 招（剑侍 / 豪杰 / 阴阳士），
 * 留一格余量。**协议层用它做 cast.slot 的边界检查**——slot 是不受信任的输入。
 */
export const MAX_SKILL_SLOTS = 8
```

- [ ] **Step 4: 加 `MoveDef` 与 `moves`**

`shared/classes.ts` 顶部加类型与两个查询函数：

```ts
/**
 * 一招。官方资料站的一行 = 这里的一个 MoveDef。
 *
 * `castTime` 挂在这里而不是挂在 spec 上：**蓄气是招式的性质，不是判定形状的
 * 性质**——官方「阴阳士每一条招式都需要较长的蓄气时间」，横跨弹道与点地圆两种
 * 形状；仙术士寒冰刺是弹道也要蓄气。和第 1 轮把 interval 从 ally_regen 提到
 * 状态目录是同一个论证。
 *
 * `official` 与 spec 里的数值**故意各写一份**：谁手改了 spec 的射程，
 * tests/moves.test.ts 那条「射程 = 官方 × 0.8」就会抓住。
 */
export interface MoveDef {
  name: string
  /** 官方级别 = 解锁门槛 */
  level: number
  /** 招式使用时间间隔（秒） */
  cd: number
  /** 蓄气秒数，0 = 无蓄气 */
  castTime: number
  spec: AttackSpec
  official: { level: number; range: number | null }
}

/**
 * 该等级已学会的招式。**必须是 moves 的前缀**——moves 按 level 升序排，
 * 所以 filter 的结果就是 slice(0, k)。这条性质保证技能栏槽位随升级永不移动：
 * 按 3 今天是这一招，100 级时还是这一招。由 tests/moves.test.ts 钉住。
 *
 * 这是纯函数，level 已经在 PlayerNet 里，所以**已学招式不进协议**
 * ——和 attrsOf、A* 路径同一套论证。
 */
export function skillsOf(cls: ClassId, level: number): MoveDef[] {
  return CLASSES[cls].moves.filter((m) => m.level <= level)
}

/** 按槽位取招式。越界返回 null —— slot 来自客户端命令，调用方必须处理 null */
export function moveOf(cls: ClassId, slot: number): MoveDef | null {
  if (!Number.isInteger(slot) || slot < 0) return null
  return CLASSES[cls].moves[slot] ?? null
}
```

CD 档位与伤害倍率阶梯写在 `CLASSES` 上方的注释里：

```ts
/**
 * ## CD 档位（demo 自创，官方只公布了 4 招）
 *
 * 官方公布过「招式使用时间间隔」的只有：霸王斧 18、神工鬼斧 12、
 * 惊雷裂地 9、狂雷七星剑 8。**这四条用官方数**，其余按下面的档位：
 *
 *   单体伤害 6 ｜ 带 DoT 7 ｜ 带缚足 8 ｜ 群攻/线形 10
 *   己方治疗 8 ｜ 己方增益 12 ｜ 阵法 12 ｜ 清除异常 20
 *
 * 挑档位而不是逐招手调，是为了「同类招式 CD 一致」这条能讲清的规则。
 * 代价：4 个现有技能被削弱了一点——剑荡八荒 6→10、灵脉结络 7→10、
 * 狂炎涌 7→10、真元入体 10→12。这是知情的。
 *
 * ## 伤害倍率阶梯（demo 自创，官方从不公布倍率）
 *
 *   1 级 1.1 ｜ 5 级 1.2 ｜ 10 级 1.25 ｜ 15 级 1.5 ｜ 20 级 1.65 ｜ 25 级 1.8
 *   带 DoT 或带控制的 −0.1（那部分伤害/价值在状态里）
 *   群攻 / 线形 −0.2（一次打多个目标）
 *
 * **没有对这条阶梯写测试**，因为两个现有招式是有理由的例外：
 * 霸王斧 1 级 1.6（CD 18 秒，官方数）、狂炎涌 1 级 2.2（要蓄气）。
 * 断言阶梯会把这两条判成错的。所以阶梯是文档，测试守的是那些**能审计**的东西
 * ——射程 = 官方 ×0.8、官方 CD、官方级别、level 升序。
 *
 * ## 弹道美术复用
 *
 * 新增的弹道招式复用现有 ProjKind：阴阳士全部 chiyanxi、仙术士 shuipu、
 * 唤灵 lingming、游侠 baiyujian。每招一种画法是美术活，留到以后。
 */
```

然后逐职业写 `attack` 与 `moves`。**六个职业的完整数据：**

```ts
  jianshi: {
    id: 'jianshi', name: '剑侍', speed: 220, tint: 0x4f9dff,
    attack: {
      name: '横剑击', level: 1, cd: 0, castTime: 0,
      spec: { kind: 'targeted', range: 60, dmgMul: 1.0, dmgType: 'phys' },
      official: { level: 1, range: 75 },
    },
    moves: [
      // 官方「追魂：每 3 秒 −80」。80 ÷ K = 20
      { name: '饮血剑舞', level: 1, cd: 7, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.0, dmgType: 'phys',
          applies: [{ id: 'zhuihun', duration: 9, mag: 20 }] },
        official: { level: 1, range: 75 } },
      { name: '回风拂柳', level: 1, cd: 6, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.1, dmgType: 'phys' },
        official: { level: 1, range: 75 } },
      // 官方「缚足（移动 −50）+ 颤栗（命中 −10）」。**颤栗待第 3 轮**（没有命中系统）
      { name: '剑刃噬心', level: 5, cd: 8, castTime: 0,
        spec: { kind: 'targeted', range: 120, dmgMul: 1.1, dmgType: 'phys',
          applies: [{ id: 'fuzu', duration: 3, mag: 0.5 }] },
        official: { level: 5, range: 150 } },
      // 官方「追魂 −150/3s」。150 ÷ K = 38
      { name: '分光斩影', level: 10, cd: 7, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.25, dmgType: 'phys',
          applies: [{ id: 'zhuihun', duration: 9, mag: 38 }] },
        official: { level: 10, range: 75 } },
      // cd 8 是官方明写的「间隔 8 秒」。官方还带颤栗 −18，**待第 3 轮**
      { name: '狂雷七星剑', level: 15, cd: 8, castTime: 0,
        spec: { kind: 'targeted', range: 120, dmgMul: 1.4, dmgType: 'phys',
          applies: [{ id: 'fuzu', duration: 3, mag: 0.5 }] },
        official: { level: 15, range: 150 } },
      { name: '慑魂一式', level: 20, cd: 6, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.65, dmgType: 'phys' },
        official: { level: 20, range: 75 } },
      // 官方「可同时对多个目标造成伤害」，做成自身圆是 demo 的选择（形状官方未写）
      { name: '剑荡八荒', level: 25, cd: 10, castTime: 0,
        spec: { kind: 'self_aoe', radius: 60, dmgMul: 1.8, dmgType: 'phys', knockback: 180 },
        official: { level: 25, range: 75 } },
    ],
  },

  haojie: {
    id: 'haojie', name: '豪杰', speed: 180, tint: 0xd9772f,
    attack: {
      name: '开山斧', level: 1, cd: 0, castTime: 0,
      spec: { kind: 'targeted', range: 60, dmgMul: 1.0, dmgType: 'phys' },
      official: { level: 1, range: 75 },
    },
    moves: [
      // cd 18 是官方明写的「招式使用时间间隔18秒」，不是平衡拍的
      { name: '霸王斧', level: 1, cd: 18, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.6, dmgType: 'phys',
          applies: [{ id: 'hunmi', duration: 2 }] },
        official: { level: 1, range: 75 } },
      // 官方「追魂 −20/3s」。20 ÷ K = 5
      { name: '泣血斧', level: 1, cd: 7, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.0, dmgType: 'phys',
          applies: [{ id: 'zhuihun', duration: 9, mag: 5 }] },
        official: { level: 1, range: 75 } },
      { name: '祭血连环斧', level: 5, cd: 6, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.2, dmgType: 'phys' },
        official: { level: 5, range: 75 } },
      // 官方「追魂 −80/3s」。80 ÷ K = 20
      { name: '怒海狂涛', level: 10, cd: 7, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.25, dmgType: 'phys',
          applies: [{ id: 'zhuihun', duration: 9, mag: 20 }] },
        official: { level: 10, range: 75 } },
      // cd 12 是官方明写的「间隔 12 秒」。官方还带衰弱（武力智力 −5），**待第 3 轮**
      { name: '神工鬼斧', level: 15, cd: 12, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.5, dmgType: 'phys',
          applies: [{ id: 'hunmi', duration: 2 }] },
        official: { level: 15, range: 75 } },
      { name: '力斩千钧', level: 20, cd: 6, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.65, dmgType: 'phys' },
        official: { level: 20, range: 75 } },
      // cd 9 是官方明写的「间隔 9 秒」
      { name: '惊雷裂地', level: 25, cd: 9, castTime: 0,
        spec: { kind: 'targeted', range: 60, dmgMul: 1.9, dmgType: 'phys' },
        official: { level: 25, range: 75 } },
    ],
  },

  yinyangshi: {
    id: 'yinyangshi', name: '阴阳士', speed: 200, tint: 0xb45cf2,
    attack: {
      name: '炽炎袭', level: 1, cd: 0, castTime: 0,
      spec: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
        dmgMul: 1.0, dmgType: 'magic', maxRange: 224,
        applies: [{ id: 'zhuihun', duration: 9, mag: 5 }] },
      official: { level: 1, range: 280 },
    },
    // **每一招 castTime 都 > 0**：官方原文每条都写「需要较长的蓄气时间」。
    // 0.6 这个数沿用现有狂炎涌的值，是 demo 自创
    moves: [
      { name: '火炎', level: 1, cd: 6, castTime: 0.6,
        spec: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
          dmgMul: 1.1, dmgType: 'magic', maxRange: 224 },
        official: { level: 1, range: 280 } },
      { name: '狂炎涌', level: 1, cd: 10, castTime: 0.6,
        spec: { kind: 'ground_aoe', range: 224, radius: 80, dmgMul: 2.2, dmgType: 'magic' },
        official: { level: 1, range: 280 } },
      { name: '残阳炙', level: 5, cd: 6, castTime: 0.6,
        spec: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
          dmgMul: 1.2, dmgType: 'magic', maxRange: 224 },
        official: { level: 5, range: 280 } },
      // 官方「缚足 −50」
      { name: '星火坠', level: 10, cd: 8, castTime: 0.6,
        spec: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
          dmgMul: 1.25, dmgType: 'magic', maxRange: 224,
          applies: [{ id: 'fuzu', duration: 3, mag: 0.5 }] },
        official: { level: 10, range: 280 } },
      // 官方带颤栗 −10，**待第 3 轮**
      { name: '业火焚心', level: 15, cd: 6, castTime: 0.6,
        spec: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
          dmgMul: 1.5, dmgType: 'magic', maxRange: 224 },
        official: { level: 15, range: 280 } },
      // 官方「致死 −50/3s，无视防御」。50 ÷ K = 13。
      // **「无视防御」当前无从实现**——还没有防御系统，没有防御可无视，第 3 轮补
      { name: '幻剑离火', level: 20, cd: 7, castTime: 0.6,
        spec: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
          dmgMul: 1.55, dmgType: 'magic', maxRange: 224,
          applies: [{ id: 'zhisi', duration: 9, mag: 13 }] },
        official: { level: 20, range: 280 } },
      // 330 是全游戏法系最远的一档
      { name: '金蛇狂舞', level: 25, cd: 6, castTime: 0.6,
        spec: { kind: 'projectile', proj: 'chiyanxi', speed: 420, radius: 12,
          dmgMul: 1.8, dmgType: 'magic', maxRange: 264 },
        official: { level: 25, range: 330 } },
    ],
  },

  xianshushi: {
    id: 'xianshushi', name: '仙术士', speed: 200, tint: 0x3fd6a8,
    attack: {
      name: '水瀑', level: 1, cd: 0, castTime: 0,
      spec: { kind: 'projectile', proj: 'shuipu', speed: 380, radius: 10,
        dmgMul: 1.0, dmgType: 'magic', maxRange: 168 },
      official: { level: 1, range: 210 },
    },
    moves: [
      // 官方「回复己方单体生命，回复力 125」。125 ÷ K = 31。距离是官方的「回复距离260」
      { name: '回春术', level: 1, cd: 8, castTime: 0,
        spec: { kind: 'ally_heal', range: 208, heal: 31 },
        official: { level: 1, range: 260 } },
      // 官方「令己方单体处于再生状态，每 3 秒回复 70 点」。70 ÷ K = 18。
      // 距离官方未公布，借回春术那一档
      { name: '真元入体', level: 5, cd: 12, castTime: 0,
        spec: { kind: 'ally_buff', range: 208,
          applies: [{ id: 'zaisheng', duration: 12, mag: 18 }] },
        official: { level: 5, range: null } },
      // 官方「己方多人疾影（移动 +15）+ 轻灵（回避 +8）」。
      // demo 做成己方单体（多人目标选择留到组队那一轮），**轻灵待第 3 轮**。
      // 1.15 与 15 秒都是 demo 自创：官方的 +15 是移动力点数，无从换算
      { name: '燕行术', level: 10, cd: 12, castTime: 0,
        spec: { kind: 'ally_buff', range: 208,
          applies: [{ id: 'jiying', duration: 15, mag: 1.15 }] },
        official: { level: 10, range: null } },
      // 官方 15 级、260、**「需要较长的蓄气时间」**。这是仙术士唯一要蓄气的招
      { name: '寒冰刺', level: 15, cd: 6, castTime: 0.6,
        spec: { kind: 'projectile', proj: 'shuipu', speed: 380, radius: 10,
          dmgMul: 1.5, dmgType: 'magic', maxRange: 208 },
        official: { level: 15, range: 260 } },
      // 官方「己方单体，回复力 350」。350 ÷ K = 88
      { name: '续命诀', level: 20, cd: 8, castTime: 0,
        spec: { kind: 'ally_heal', range: 208, heal: 88 },
        official: { level: 20, range: 260 } },
      // 官方「为本屏范围内己方清除不利异常状态」。「本屏」没给数，
      // 借同为仙术士群体范围技的天降甘霖（官方回复范围 420 × 0.8 = 336）
      { name: '太极清灵术', level: 25, cd: 20, castTime: 0,
        spec: { kind: 'dispel', radius: 336 },
        official: { level: 25, range: null } },
    ],
  },

  huanling: {
    id: 'huanling', name: '唤灵', speed: 200, tint: 0xf0c94b,
    attack: {
      name: '铃鸣', level: 1, cd: 0, castTime: 0,
      spec: { kind: 'projectile', proj: 'lingming', speed: 400, radius: 11,
        dmgMul: 1.0, dmgType: 'magic', maxRange: 192 },
      official: { level: 1, range: 240 },
    },
    // **唤灵 1~4 级一招技能都没有**：它的第一招灵脉结络是官方 5 级。
    // 官方给唤灵 ≤25 级只有五条，其中 1 级那两条是普攻（铃鸣）与纯护盾招
    // （真言灵障，主体是吸收盾，第 3 轮才做）。这是官方分布的直接后果，不做补偿
    moves: [
      { name: '灵脉结络', level: 5, cd: 10, castTime: 0,
        spec: { kind: 'line_aoe', range: 208, width: 76, dmgMul: 1.5, dmgType: 'magic',
          applies: [{ id: 'jiansu', duration: 2, mag: 0.5 }] },
        official: { level: 5, range: 260 } },
      // 官方两页数值冲突（资料站 260、专题页 240，见考据文档 §3 的 ⚠），
      // 按考据文档建议取资料站的 260。摄魂每跳量官方未公布，取 5，demo 自创
      { name: '流金焕铃', level: 10, cd: 7, castTime: 0,
        spec: { kind: 'projectile', proj: 'lingming', speed: 400, radius: 11,
          dmgMul: 1.25, dmgType: 'magic', maxRange: 208,
          applies: [{ id: 'shehun', duration: 9, mag: 5 }] },
        official: { level: 10, range: 260 } },
      { name: '铃鸣三啸', level: 20, cd: 6, castTime: 0,
        spec: { kind: 'projectile', proj: 'lingming', speed: 400, radius: 11,
          dmgMul: 1.65, dmgType: 'magic', maxRange: 192 },
        official: { level: 20, range: 240 } },
    ],
  },

  youxia: {
    id: 'youxia', name: '游侠', speed: 210, tint: 0xcfd8c4,
    attack: {
      name: '白羽箭', level: 1, cd: 0, castTime: 0,
      spec: { kind: 'projectile', proj: 'baiyujian', speed: 520, radius: 9,
        dmgMul: 1.0, dmgType: 'phys', maxRange: 264 },
      official: { level: 1, range: 330 },
    },
    moves: [
      // 阵法类官方一律不公布距离，借同为 1 级的白羽箭那一档
      { name: '箭阵', level: 1, cd: 12, castTime: 0,
        spec: { kind: 'arrow_field', range: 264, radius: 110, dmgMul: 0.7,
          dmgType: 'phys', interval: 0.8, duration: 8 },
        official: { level: 1, range: null } },
      // 官方「追魂风箭，最大叠 10 层」。每跳量官方未公布，取 5，demo 自创
      { name: '旋风箭', level: 5, cd: 7, castTime: 0,
        spec: { kind: 'projectile', proj: 'baiyujian', speed: 520, radius: 9,
          dmgMul: 1.1, dmgType: 'phys', maxRange: 264,
          applies: [{ id: 'zhuihunfengjian', duration: 12, mag: 5 }] },
        official: { level: 5, range: 330 } },
      // 官方带颤栗，**待第 3 轮**
      { name: '飞羽弩箭', level: 15, cd: 6, castTime: 0,
        spec: { kind: 'projectile', proj: 'baiyujian', speed: 520, radius: 9,
          dmgMul: 1.5, dmgType: 'phys', maxRange: 264 },
        official: { level: 15, range: 330 } },
      // 官方「重伤（受治疗降低，叠 3 层）+ 多目标」。**重伤待第 3 轮**。
      // 官方只写「多目标」没写形状，做成前方线形是 demo 的选择
      { name: '疾如雷电', level: 20, cd: 10, castTime: 0,
        spec: { kind: 'line_aoe', range: 264, width: 90, dmgMul: 1.45, dmgType: 'phys' },
        official: { level: 20, range: 330 } },
      // 官方「放置在地上，敌人触碰后眩晕，同时阵法立刻消失」。不带伤害
      { name: '旋箭阵', level: 25, cd: 12, castTime: 0,
        spec: { kind: 'trap_field', range: 264, radius: 70,
          applies: [{ id: 'xuanyun', duration: 2 }], duration: 12 },
        official: { level: 25, range: null } },
    ],
  },
```

**旧字段这一步全部保留**（`attackName` / `skillName` / `skillCd` / `skill` / `manual`），
Task 4 才删。`attack` 字段从 `AttackSpec` 变成了 `MoveDef`，所以旧的
`attack` 读法要临时兼容：把旧字段 `attackSpec` 留成 `attack.spec` 的别名？
**不用**——`attack` 改成 `MoveDef` 会立刻打破 `sim.ts` / `combatResolve.ts` /
`Effects.ts`。所以这一步 `attack` 用**新名字** `attackMove: MoveDef`，
旧的 `attack: AttackSpec` 原样留着，Task 4 里把 `attackMove` 改名成 `attack`。

> 也就是说 Task 3 的 `ClassConfig` 长这样（临时并存）：
> ```ts
> export interface ClassConfig {
>   id, name, speed, tint
>   // 旧的，Task 4 删
>   skillCd: number
>   attackName: string
>   skillName: string
>   attack: AttackSpec
>   skill: AttackSpec
>   manual: ItemId
>   // 新的
>   attackMove: MoveDef
>   moves: MoveDef[]
> }
> ```
> `tests/moves.test.ts` 里凡是写 `CLASSES[id].attack` 的地方，
> Task 3 阶段写成 `CLASSES[id].attackMove`；Task 4 改名后再统一。

- [ ] **Step 5: 跑测试确认通过**

```bash
npm run typecheck
npx vitest run tests/moves.test.ts tests/classes.test.ts
```

Expected: 全部 PASS（`tests/classes.test.ts` 现有断言不受影响，因为旧字段还在）

- [ ] **Step 6: 提交**

```bash
git add shared/classes.ts shared/constants.ts tests/moves.test.ts
git commit -m "feat: 35 招招式表与 MoveDef —— 数据先落地，旧字段暂时并存

六职业 1~25 级的官方招式表逐条录入，新增 28 招（共 35）：剑侍/豪杰/阴阳士
各 7、仙术士 6、唤灵 3、游侠 5。射程一律官方 ×0.8，DoT 与治疗量一律官方 ÷ K。

moves 按 level 升序，所以「已学」永远是数组前缀（skillsOf 的输出恒等于
slice(0,k)），技能栏槽位随升级永不移动。这条性质由测试钉住——不排序的话
filter 出来是稀疏子集，升级时槽位会前后错动，肌肉记忆全废。

castTime 挂在 MoveDef 上而不是 spec 上：蓄气是招式的性质不是判定形状的性质。
official 与 spec 里的数值故意各写一份，谁手改一边都会被「射程 = 官方 ×0.8」抓住。

CD 档位与伤害倍率阶梯写在注释里。**没有对倍率阶梯写测试**：霸王斧（CD 18 秒，
官方数）与狂炎涌（要蓄气）是有理由的例外，断言阶梯会把它们判成错的。
测试守的是能审计的东西——射程换算、官方 CD、官方级别、level 升序。

这一步只加不删：新的 attackMove / moves 与旧的 attack / skill / skillCd 并存，
现有测试全绿。28 招的数据录入因此单独过一道，不和下一步的大改混在一起。"
```

---

## Task 4: 切换到槽位制

**这一步必然大**：`ClassConfig` 删旧字段会同时打破模拟层、服务端、客户端与
八个测试文件，硬拆会留下编译不过的中间提交。第 1 轮的 Task 2~4 就是这么合并的。

**Files:**
- Modify: `shared/classes.ts`、`shared/types.ts`、`shared/protocol.ts`、`shared/sim.ts`、`shared/items.ts`、`server/combatResolve.ts`、`server/net.ts`、`server/room.ts`、`server/loop.ts`、`server/persistence.ts`、`client/net/Reconciler.ts`、`client/render/Effects.ts`、`client/ui/skillInfo.ts`、`client/ui/Hud.ts`、`client/ui/Menu.ts`、`client/scenes/GameScene.ts`
- Test: `tests/moves.test.ts`、`tests/classes.test.ts`、`tests/combat.test.ts`、`tests/protocol.test.ts`、`tests/reconciler.test.ts`、`tests/server.skills.test.ts`、`tests/server.drops.test.ts`、`tests/persistence.test.ts`、`tests/sim.player.test.ts`、`tests/skillInfo.test.ts`

**Interfaces:**
- Consumes: Task 3 的 `MoveDef` / `moves` / `skillsOf` / `moveOf` / `MAX_SKILL_SLOTS`
- Produces:
  - `ClassConfig` 最终形状：`{ id, name, speed, tint, attack: MoveDef, moves: MoveDef[] }`
  - `Command.cast` = `{ type: 'cast'; slot: number; x?: number; y?: number }`
  - `PlayerState.skillCds: number[]`（`hasSkill` 与 `skillCd` 删除）
  - `SelfNet.skillCds: number[]`（`hasSkill` 与 `skillCd` 删除）
  - `castTimeOf(cls: ClassId, slot: number): number`
  - `SavedProfile` 删 `hasSkill`
  - `GameEvent` 删 `learn`

- [ ] **Step 1: 写失败测试**

`tests/protocol.test.ts` 追加：

```ts
describe('cast 的 slot 校验', () => {
  const wrap = (cmd: unknown) =>
    parseClientMsg(JSON.stringify({ t: 'input', inputs: [{ seq: 0, cmd }] }))

  it('合法 slot 收下', () => {
    expect(wrap({ type: 'cast', slot: 0 })).not.toBeNull()
    expect(wrap({ type: 'cast', slot: MAX_SKILL_SLOTS - 1 })).not.toBeNull()
  })

  it('缺 slot、负数、非整数、超上限一律拒 —— slot 是不受信任的输入', () => {
    expect(wrap({ type: 'cast' })).toBeNull()
    expect(wrap({ type: 'cast', slot: -1 })).toBeNull()
    expect(wrap({ type: 'cast', slot: 1.5 })).toBeNull()
    expect(wrap({ type: 'cast', slot: MAX_SKILL_SLOTS })).toBeNull()
    expect(wrap({ type: 'cast', slot: '0' })).toBeNull()
  })

  it('带落点的 cast 照常收', () => {
    const m = wrap({ type: 'cast', slot: 1, x: 100, y: 200 })
    expect(m).not.toBeNull()
  })
})
```

`tests/sim.player.test.ts` 里技能那一段改成按槽位，并加两条：

```ts
describe('技能：按槽位', () => {
  it('等级不够的槽位放不出来', () => {
    // 剑侍的 5 级招在 slot 2
    const p = mkPlayer('jianshi', { level: 1 })
    expect(run(p, mkCtx(), { type: 'cast', slot: 2 })).toEqual([])
    expect(p.skillCds.every((c) => c === 0)).toBe(true)
  })

  it('等级够了就放得出来，并只让那一槽进 CD', () => {
    const p = mkPlayer('jianshi', { level: 5 })
    expect(run(p, mkCtx(), { type: 'cast', slot: 2 }))
      .toEqual([{ type: 'skill', slot: 2, tx: undefined, ty: undefined }])
    expect(p.skillCds[2]).toBeCloseTo(CLASSES.jianshi.moves[2].cd, 6)
    expect(p.skillCds[0]).toBe(0)
    expect(p.skillCds[1]).toBe(0)
  })

  it('每招各自一个 CD，互不干扰', () => {
    const p = mkPlayer('jianshi', { level: 25 })
    run(p, mkCtx(), { type: 'cast', slot: 0 })
    run(p, mkCtx(), { type: 'cast', slot: 1 })
    expect(p.skillCds[0]).toBeGreaterThan(0)
    expect(p.skillCds[1]).toBeGreaterThan(0)
    expect(p.skillCds[2]).toBe(0)
  })

  it('越界槽位在模拟层也不生效 —— 协议层已经拒了，这是第二道', () => {
    const p = mkPlayer('jianshi', { level: 25 })
    expect(run(p, mkCtx(), { type: 'cast', slot: 99 })).toEqual([])
  })

  it('蓄气按槽位取 —— 阴阳士每招都蓄气', () => {
    const p = mkPlayer('yinyangshi', { level: 1 })
    run(p, mkCtx('yinyangshi'), { type: 'cast', slot: 0, x: 1200, y: 1200 })
    expect(p.castRemain).toBeGreaterThan(0)
  })
})
```

`tests/persistence.test.ts` 追加：

```ts
it('读得出带 has_skill 列的老存档 —— 线上有真实存档，这一条不能错', () => {
  const s = new Store(':memory:')
  s.save('tok', {
    nickname: '甲', cls: 'jianshi', level: 3, exp: 10, hp: 50,
    wuzhu: 7, inventory: [{ itemId: 'wuzhu', count: 3 }],
  })
  const got = s.load('tok')
  expect(got).not.toBeNull()
  expect(got!.level).toBe(3)
  expect(got).not.toHaveProperty('hasSkill')
  s.close()
})
```

- [ ] **Step 2: 跑测试确认失败**

```bash
npx vitest run tests/protocol.test.ts tests/sim.player.test.ts
```

Expected: FAIL —— `cast` 还不接 `slot`、`skillCds` 不存在

- [ ] **Step 3: `shared/classes.ts` 删旧字段、`attackMove` 改名 `attack`**

```ts
export interface ClassConfig {
  id: ClassId
  name: string
  speed: number
  tint: number
  /** 普攻。右键点怪触发，**不占技能栏**，CD 走敏捷派生的 attackCd */
  attack: MoveDef
  /** 技能栏。**按 level 升序**，见 skillsOf */
  moves: MoveDef[]
}
```

删掉 `skillCd` / `attackName` / `skillName` / `skill` / `manual` 五个字段，
以及 `manualFor` / `classOfManual` 两个函数。`attackMove` 改名成 `attack`。

`castTimeOf` 与 `attackRangeOf` 改签名：

```ts
/** 该槽位招式的蓄气时间，越界或没这一招返回 0 */
export function castTimeOf(cls: ClassId, slot: number): number {
  return moveOf(cls, slot)?.castTime ?? 0
}

/** 普攻射程。锁定制下 stepPlayer 靠它判断「走到位了没有」 */
export function attackRangeOf(cls: ClassId): number {
  const a = CLASSES[cls].attack.spec
  if (a.kind === 'targeted') return a.range
  if (a.kind === 'projectile') return a.maxRange
  return 0
}
```

- [ ] **Step 4: `shared/types.ts`**

```ts
// Command
-  | { type: 'cast'; x?: number; y?: number }
+  /** 释放技能。slot 是技能栏槽位（0 基）。需要落点的招式带 x/y */
+  | { type: 'cast'; slot: number; x?: number; y?: number }

// SimAction：skill 与 castDone 都带上 slot，服务端据此取 spec
-  | { type: 'skill'; tx?: number; ty?: number }
-  | { type: 'castDone'; tx?: number; ty?: number }
+  | { type: 'skill'; slot: number; tx?: number; ty?: number }
+  | { type: 'castDone'; slot: number; tx?: number; ty?: number }

// PlayerState
-  hasSkill: boolean
-  skillCd: number
+  /**
+   * 每招各自的冷却剩余（秒），下标 = 技能栏槽位。
+   * 长度 = CLASSES[cls].moves.length，职业不会变所以长度不变。
+   * **只有值进协议，长度是派生的**——对照 skillsOf：招式学没学能从 level 推，
+   * 冷却剩多少是服务端的账。
+   */
+  skillCds: number[]

// 蓄气中要记住是哪一槽在蓄，castDone 才知道结算哪一招
+  /** 蓄气中的槽位，castDone 时消费。没在蓄气时是 -1 */
+  castSlot: number
```

- [ ] **Step 5: `shared/sim.ts` 的 cast 分支**

```ts
    case 'cast': {
      const move = moveOf(p.cls, cmd.slot)
      // 三道闸：这一槽存在吗、等级够吗、CD 走完了吗。
      // 协议层已经拦过越界 slot，这里是第二道——那是校验，这是游戏规则
      if (!move) return []
      if (move.level > p.level) return []
      if (p.skillCds[cmd.slot] > 0) return []
      p.skillCds[cmd.slot] = move.cd
      const landing = cmd.x !== undefined && cmd.y !== undefined
        ? { x: cmd.x, y: cmd.y }
        : null
      if (landing) p.facing = Math.atan2(landing.y - p.y, landing.x - p.x)
      if (move.castTime > 0) {
        p.castTarget = landing
        p.castSlot = cmd.slot
        p.castRemain = move.castTime
        p.anim = 'cast'
        return []
      }
      p.anim = 'attack'
      return [{ type: 'skill', slot: cmd.slot, tx: landing?.x, ty: landing?.y }]
    }
```

`stepPlayer` 顶部的 CD 递减改成遍历数组：

```ts
-  p.skillCd = tickDown(p.skillCd, ctx.dt)
+  for (let i = 0; i < p.skillCds.length; i++) {
+    p.skillCds[i] = tickDown(p.skillCds[i], ctx.dt)
+  }
```

蓄气结束那一段带上槽位：

```ts
     if (before > 0 && p.castRemain === 0) {
-      actions.push({ type: 'castDone', tx: p.castTarget?.x, ty: p.castTarget?.y })
+      actions.push({
+        type: 'castDone', slot: p.castSlot,
+        tx: p.castTarget?.x, ty: p.castTarget?.y,
+      })
       p.castTarget = null
+      p.castSlot = -1
     }
```

`StepCtx` 里 `skillCd` 与 `castTime` 两个字段**删掉**——它们现在按槽位从
`CLASSES` 现算，不用调用方传。`clonePlayer` 里 `skillCds` 要深拷贝
（`skillCds: [...p.skillCds]`），理由和 `path`、`statuses` 一样。

- [ ] **Step 6: `shared/protocol.ts`**

```ts
 export interface SelfNet {
   ...
-  hasSkill: boolean
   attackCd: number
-  skillCd: number
+  /** 每招各自的冷却剩余，下标 = 槽位 */
+  skillCds: number[]
   castRemain: number
   ...
 }

 export type GameEvent =
   ...
-  | { type: 'learn'; playerId: string; skillName: string }
```

`parseCommand` 的 cast 分支：

```ts
    case 'cast': {
      // slot 是不受信任的输入，边界检查放在协议层——模拟层再查一次「学了没有」，
      // 那是游戏规则，两层职责不同
      if (!Number.isInteger(o.slot)) return null
      const slot = o.slot as number
      if (slot < 0 || slot >= MAX_SKILL_SLOTS) return null
      const x = finiteNum(o.x)
      const y = finiteNum(o.y)
      if (x === null || y === null) return { type: 'cast', slot }
      return { type: 'cast', slot, x, y }
    }
```

- [ ] **Step 7: 服务端四处**

`server/combatResolve.ts` 的 `resolvePlayerAction` 改成按槽位取 spec：

```ts
-export function resolvePlayerAction(
-  room: Room, p: PlayerState, which: 'attack' | 'skill',
-  tx?: number, ty?: number,
-): void {
-  if (p.dead) return
-  if (which === 'skill' && !p.hasSkill) return
-  const cfg = CLASSES[p.cls]
-  const spec: AttackSpec = which === 'attack' ? cfg.attack : cfg.skill
+/**
+ * 结算玩家的一次出招。普攻传 slot = -1，技能传槽位。
+ * 「这一槽学了没有」在这里再查一次——stepPlayer 那边查过，
+ * 但 castDone 是隔了几个子步之后才结算的，中间可能死过一次
+ */
+export function resolvePlayerAction(
+  room: Room, p: PlayerState, slot: number,
+  tx?: number, ty?: number,
+): void {
+  if (p.dead) return
+  const move = slot < 0 ? CLASSES[p.cls].attack : moveOf(p.cls, slot)
+  if (!move) return
+  if (slot >= 0 && move.level > p.level) return
+  const spec = move.spec
```

`server/loop.ts`：动作分派带上 slot、快照发 `skillCds`、`pushCastEvent` 带 slot。

```ts
       for (const a of stepPlayer(p, input.cmd, ctx)) {
         if (a.type === 'statusTick') {
           applyPlayerStatusTick(room, p, a)
           continue
         }
-        const which: 'attack' | 'skill' = a.type === 'attack' ? 'attack' : 'skill'
-        const tx = a.type === 'attack' ? undefined : a.tx
-        const ty = a.type === 'attack' ? undefined : a.ty
-        resolvePlayerAction(room, p, which, tx, ty)
-        pushCastEvent(room, p, which, tx, ty)
+        // 普攻用 -1 表示「不是技能栏里的招」
+        const slot = a.type === 'attack' ? -1 : a.slot
+        const tx = a.type === 'attack' ? undefined : a.tx
+        const ty = a.type === 'attack' ? undefined : a.ty
+        resolvePlayerAction(room, p, slot, tx, ty)
+        pushCastEvent(room, p, slot, tx, ty)
       }
```

`CastEvent` 的 `which: 'attack' | 'skill'` 改成 `slot: number`
（客户端据此从 `CLASSES` 取 spec 画特效）。

`server/room.ts` 的 `newPlayer`：

```ts
-    hasSkill: false,
-    skillCd: 0,
+    skillCds: CLASSES[cls].moves.map(() => 0),
+    castSlot: -1,
```

`flushPlayer` 不再传 `hasSkill`。

`server/net.ts`：删掉拾取秘籍解锁技能那一段（第 27 行附近整块）。
捡到 `mj_*` 现在就是普通材料进背包，不发 `learn` 也不弹提示。

`server/persistence.ts`：

```ts
 export interface SavedProfile {
   nickname: string
   cls: ClassId
   level: number
   exp: number
   hp: number
-  hasSkill: boolean
   wuzhu: number
   inventory: InventorySlot[]
 }
```

`Row` 的 `has_skill` 字段保留（select 还在读那一列，只是不用），
`load` 不再返回它；`save` 写常量：

```ts
-      hasSkill: p.hasSkill ? 1 : 0,
+      // has_skill 这一列废弃了（招式改成按等级解锁）。**表结构不动、不写迁移**：
+      // 列是 NOT NULL，插入时不能省，所以写常量 0。
+      // load 不再读它，线上老存档因此照样读得出来
+      hasSkill: 0,
```

`select` 语句里的 `has_skill` 可以留着（读了不用），也可以从语句里去掉。
**去掉更干净**，`Row` 接口同时删掉那个字段。

- [ ] **Step 8: 客户端五处**

`client/net/Reconciler.ts`：

```ts
-    base.hasSkill = self.hasSkill
-    base.skillCd = self.skillCd
+    base.skillCds = [...self.skillCds]
```

`client/render/Effects.ts`：`playCastEffect` 的入参从 `which` 改成 `slot`，
取 spec 的那一行改成：

```ts
-  const spec: AttackSpec = fx.which === 'attack' ? cfg.attack : cfg.skill
+  const move = fx.slot < 0 ? cfg.attack : moveOf(fx.cls, fx.slot)
+  if (!move) return
+  const spec: AttackSpec = move.spec
```

switch 补三个新原型的分支：

```ts
+    // 己方单体瞬回：一圈绿环 + 一次上飘的光点，和 ally_buff 同一套视觉语言
+    case 'ally_heal': allyHealFx(scene, fx, spec); break
+    // 驱散：一圈白光由内向外扩，读作「一次性清场」
+    case 'dispel': dispelFx(scene, fx, spec); break
+    // 陷阱阵法：一圈虚线环，比 arrow_field 的实心环更「待发」
+    case 'trap_field': trapFieldFx(scene, fx, spec); break
```

三个新特效函数照现有 `allyRegenFx` / `arrowFieldFx` 的写法实现：
**几何一律从 spec 现算**（`spec.range` / `spec.radius`），
世界里的圆在屏幕上画成椭圆（纵向压 `Y_SCALE`），这两条是现有铁律。

`client/ui/skillInfo.ts`：删掉 `OFFICIAL_MOVE`（并入 `MoveDef.official`），
`describeSpec` 补三个新原型：

```ts
    case 'ally_heal':
      return {
        proto: '己方单体瞬回',
        range: `射程 ${spec.range}`,
        extra: [`回复 ${spec.heal} 点`],
      }
    case 'dispel':
      return {
        proto: '清除不利状态',
        range: `半径 ${spec.radius}`,
        extra: ['清掉范围内己方的全部不利异常'],
      }
    case 'trap_field':
      return {
        proto: '阵法·陷阱',
        range: `放置距离 ${spec.range} · 半径 ${spec.radius}`,
        extra: [
          `存活 ${spec.duration} 秒`,
          '敌人触碰即触发，阵法随即消失（官方规则）',
          ...describeApplies(spec.applies),
        ],
      }
```

`client/ui/Hud.ts` 与 `client/ui/Menu.ts`：这一步只做**能编译**的最小改动
（`HudView` 删 `hasSkill`、`skillCd` 换成 `skillCds`；`Menu` 的技能页先只列
`skillsOf` 出来的那些，用 `move.name` / `move.cd` / `move.official`）。
技能栏与技能页的正式形态是 Task 5、6。

`client/scenes/GameScene.ts`：`toLocal` 里 `hasSkill` / `skillCd` 换成 `skillCds`；
`pressSkill()` 暂时改成 `pressSlot(0)`（数字键在 Task 5 接）；
`playLocalCast` 里 `which` 改 `slot`。

- [ ] **Step 9: 改测试**

- `tests/moves.test.ts`：`attackMove` 全部改成 `attack`
- `tests/classes.test.ts`：删掉针对 `skill` / `skillName` / `skillCd` / `manual` 的断言
  （它们已经搬到 `tests/moves.test.ts` 了），`rangeOf` 用 `MoveDef`
- `tests/combat.test.ts`、`tests/server.skills.test.ts`：`resolvePlayerAction` 的
  `'attack'` → `-1`、`'skill'` → 对应槽位；`CLASSES[x].skill` → `CLASSES[x].moves[i].spec`
- `tests/server.drops.test.ts`：删掉 `learn` 事件与秘籍解锁那几条，
  改成断言「捡到 `mj_*` 只是进背包」
- `tests/persistence.test.ts`：`save` 的入参去掉 `hasSkill`
- `tests/reconciler.test.ts`、`tests/sim.*`：`hasSkill` / `skillCd` → `skillCds` / `castSlot`
- `tests/skillInfo.test.ts`：`OFFICIAL_MOVE` 的用例改成读 `MoveDef.official`

```bash
grep -rn "hasSkill\|skillCd\b\|manualFor\|classOfManual\|OFFICIAL_MOVE\|'learn'" \
  shared/ server/ client/ tests/ scripts/
```

这条命令要只剩 `skillCds`。

- [ ] **Step 10: 改 `shared/items.ts`**

6 个 `mj_*` 的 `kind` 从 `'manual'` 改成 `'material'`，并加注释：

```ts
  // 秘籍在第 2 轮降级成普通材料：招式改成按等级解锁，秘籍不再解锁任何东西。
  // 掉落表里保留，第 4 轮的 NPC 商店会收它们。
  // 老玩家背包里已有的秘籍因此变成杂物，但不会报错
```

`ItemKind` 里的 `'manual'` 如果没别人用了就删掉（`grep "'manual'"` 确认）。

- [ ] **Step 11: 跑全量**

```bash
npm run typecheck
npm test
npm run build
```

Expected: 除 `persistence` / `server.chat` / `server.join` 三个
`better-sqlite3` 预先存在的失败外全绿。**注意 `persistence.test.ts` 本轮加了新用例，
本机跑不了，要在容器里验**（见 Task 7）。

- [ ] **Step 12: 提交**

```bash
git add -A
git commit -m "refactor: 招式改成槽位制 —— 删掉 hasSkill 与单数的 skill

ClassConfig 的 skillCd / attackName / skillName / skill / manual 五个字段删掉，
只留 attack: MoveDef 与 moves: MoveDef[]。这一步必然大：删旧字段会同时打破
模拟层、服务端、客户端与八个测试文件，硬拆会留下编译不过的中间提交。

**已学招式不进协议**：skillsOf(cls, level) 是纯函数，level 已经在 PlayerNet 里，
两端各自算必然同值——和 attrsOf、A* 路径同一套论证。hasSkill 从 PlayerState、
SelfNet、存档三处一起消失。对照 skillCds：招式学没学能从 level 推，
冷却剩多少是服务端的账，所以那个进协议。

cast 命令加 slot，边界检查放在协议层（slot 是不受信任的输入），模拟层再查
「这一槽存在吗、等级够吗、CD 走完了吗」——那是游戏规则，两层职责不同。

蓄气要记住是哪一槽在蓄（castSlot），否则 castDone 不知道结算哪一招。
StepCtx 的 skillCd 与 castTime 两个字段删掉：现在按槽位从 CLASSES 现算，
不用调用方传。

秘籍降级成普通材料，learn 事件与「拾取秘籍解锁技能」那条路一起删掉。
存档：has_skill 列保留、save 写常量 0、load 不读——**表结构不动、不写迁移**，
线上老存档照样读得出来。"
```

---

## Task 5: 数字键与技能栏

**Files:**
- Create: `client/render/skillBar.ts`
- Modify: `client/input/Keys.ts`、`client/ui/Hud.ts`、`client/scenes/GameScene.ts`
- Test: `tests/skillBar.test.ts`（新增）、`tests/keys.test.ts`

**Interfaces:**
- Consumes: `skillsOf`、`moveOf`、`MoveDef`、`SelfNet.skillCds`
- Produces:
  - `KEY.slots: readonly string[]`（`'Digit1'`…`'Digit7'`）
  - `function skillBarSlots(cls, level, skillCds, castRemain, castSlot): SkillSlotView[]`
  - `interface SkillSlotView { key: string; name: string; ratio: number; locked: boolean; unlockLevel: number; casting: boolean }`

- [ ] **Step 1: 写失败测试**

创建 `tests/skillBar.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { skillBarSlots } from '../client/render/skillBar'
import { CLASSES } from '../shared/classes'

const zeros = (n: number) => Array.from({ length: n }, () => 0)

describe('skillBarSlots', () => {
  it('格子数 = 该职业招式总数，未解锁的也占位', () => {
    const v = skillBarSlots('jianshi', 1, zeros(7), 0, -1)
    expect(v).toHaveLength(7)
  })

  it('键号从 1 开始', () => {
    const v = skillBarSlots('jianshi', 25, zeros(7), 0, -1)
    expect(v.map((s) => s.key)).toEqual(['1', '2', '3', '4', '5', '6', '7'])
  })

  it('等级不够的格子 locked 且带解锁等级', () => {
    const v = skillBarSlots('jianshi', 1, zeros(7), 0, -1)
    expect(v[0].locked).toBe(false)
    expect(v[1].locked).toBe(false)   // 剑侍两个 1 级招
    expect(v[2].locked).toBe(true)
    expect(v[2].unlockLevel).toBe(5)
  })

  it('唤灵 1 级全部锁着 —— 它的第一招是 5 级', () => {
    const v = skillBarSlots('huanling', 1, zeros(3), 0, -1)
    expect(v.every((s) => s.locked)).toBe(true)
    expect(v[0].unlockLevel).toBe(5)
  })

  it('CD 比例按各自招式的 cd 归一化', () => {
    const cds = zeros(7)
    const move = CLASSES.jianshi.moves[0]
    cds[0] = move.cd / 2
    const v = skillBarSlots('jianshi', 25, cds, 0, -1)
    expect(v[0].ratio).toBeCloseTo(0.5, 6)
    expect(v[1].ratio).toBe(0)
  })

  it('CD 比例钳在 0~1', () => {
    const cds = zeros(7)
    cds[0] = 999
    expect(skillBarSlots('jianshi', 25, cds, 0, -1)[0].ratio).toBe(1)
  })

  it('正在蓄气的那一格标 casting，别的不标', () => {
    const v = skillBarSlots('yinyangshi', 25, zeros(7), 0.3, 1)
    expect(v[1].casting).toBe(true)
    expect(v[0].casting).toBe(false)
  })

  it('castRemain 为 0 时谁都不在蓄气', () => {
    const v = skillBarSlots('yinyangshi', 25, zeros(7), 0, 1)
    expect(v.every((s) => !s.casting)).toBe(true)
  })

  it('名字取自招式表', () => {
    const v = skillBarSlots('haojie', 1, zeros(7), 0, -1)
    expect(v[0].name).toBe('霸王斧')
  })
})
```

`tests/keys.test.ts` 追加：

```ts
it('数字键 1~7 全在 PREVENT 里 —— 漏一个那一键到插件那侧就是放行', () => {
  for (const code of KEY.slots) expect(PREVENT.has(code), code).toBe(true)
})

it('技能栏键位是 Digit1~Digit7，七个', () => {
  expect(KEY.slots).toEqual([
    'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7',
  ])
})
```

- [ ] **Step 2: 跑测试确认失败**

```bash
npx vitest run tests/skillBar.test.ts tests/keys.test.ts
```

Expected: FAIL —— 模块不存在、`KEY.slots` 未定义

- [ ] **Step 3: 实现 `client/render/skillBar.ts` 的纯函数部分**

```ts
import { CLASSES, type ClassId } from '../../shared/classes'

export interface SkillSlotView {
  /** 显示的键号，'1' 起 */
  key: string
  name: string
  /** CD 剩余比例，0 = 可用，1 = 刚放完 */
  ratio: number
  locked: boolean
  /** 解锁所需等级。locked 为 false 时也填着，菜单里用得上 */
  unlockLevel: number
  casting: boolean
}

/**
 * 技能栏要画什么。**纯函数**，所以能在 node 环境单测——
 * 和 render/statusIcons.ts 的 iconRow、render/labels.ts 的 stackLabels 同一个套路：
 * 「画什么」可测，「怎么画」交给 Phaser。
 *
 * 未解锁的格子**也占位**：位置固定，玩家才能预期「5 级会在第 3 格」。
 */
export function skillBarSlots(
  cls: ClassId, level: number, skillCds: number[],
  castRemain: number, castSlot: number,
): SkillSlotView[] {
  return CLASSES[cls].moves.map((m, i) => ({
    key: String(i + 1),
    name: m.name,
    ratio: m.cd > 0 ? Math.max(0, Math.min(1, (skillCds[i] ?? 0) / m.cd)) : 0,
    locked: m.level > level,
    unlockLevel: m.level,
    casting: castRemain > 0 && castSlot === i,
  }))
}
```

- [ ] **Step 4: `KEY.slots`**

`client/input/Keys.ts`：

```ts
 export const KEY = {
-  skill: 'KeyQ',
   stop: 'KeyS',
   ...
+  /**
+   * 技能栏。原作的快捷栏就是数字键，而 1~7 在这个 demo 里完全空着
+   * （Q/S/D/C/F2/Tab 都占着别的）。下标 = 槽位。
+   */
+  slots: ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7'],
 } as const
```

`PREVENT` 的推导要能吃数组：

```ts
-export const PREVENT = new Set<string>([...Object.values(KEY), 'Space'])
+// KEY.slots 是数组，所以要摊平。漏了摊平的话七个数字键都不在 PREVENT 里，
+// 到插件那侧就是一路放行
+export const PREVENT = new Set<string>([
+  ...Object.values(KEY).flatMap((v) => (Array.isArray(v) ? [...v] : [v])),
+  'Space',
+])
```

- [ ] **Step 5: Phaser 绘制 + 接进 Hud**

在 `client/render/skillBar.ts` 追加绘制函数（不进单测，Phaser 依赖）：

```ts
import type Phaser from 'phaser'

export const SLOT_W = 62
export const SLOT_H = 34
const GAP = 4

export interface SkillBarGfx {
  g: Phaser.GameObjects.Graphics
  labels: Phaser.GameObjects.Text[]
}

/** 建一排格子。数量按职业招式数一次建好，之后只重画不增删 */
export function makeSkillBar(scene: Phaser.Scene, count: number): SkillBarGfx {
  const g = scene.add.graphics().setScrollFactor(0).setDepth(100)
  const labels = Array.from({ length: count }, () => scene.add.text(0, 0, '', {
    fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
    fontSize: '11px',
  }).setScrollFactor(0).setDepth(101).setOrigin(0.5, 0))
  return { g, labels }
}

/**
 * 画在屏幕底部居中。y 是这一排的顶边。
 * 底部居中原来是 #chat-input 的位置，但那是个 DOM 覆盖层、只在打字时出现，
 * 而且更靠下（bottom: 28px），不冲突。
 */
export function drawSkillBar(
  gfx: SkillBarGfx, screenW: number, y: number, slots: SkillSlotView[],
): void {
  const { g, labels } = gfx
  g.clear()
  const total = slots.length * SLOT_W + (slots.length - 1) * GAP
  const left = (screenW - total) / 2
  slots.forEach((s, i) => {
    const x = left + i * (SLOT_W + GAP)
    // 底板：锁着的更暗
    g.fillStyle(0x000000, s.locked ? 0.65 : 0.5)
    g.fillRect(x, y, SLOT_W, SLOT_H)
    // 边框：能放的时候亮，蓄气中是橙的
    g.lineStyle(1, s.casting ? 0xffb03a : s.locked ? 0x3a3f4b : 0x6b7080, 1)
    g.strokeRect(x, y, SLOT_W, SLOT_H)
    // CD 遮罩：从底部往上升
    if (s.ratio > 0) {
      g.fillStyle(0x000000, 0.55)
      g.fillRect(x, y + SLOT_H * (1 - s.ratio), SLOT_W, SLOT_H * s.ratio)
    }
    const t = labels[i]
    t.setPosition(x + SLOT_W / 2, y + 4)
    t.setText(s.locked ? `${s.key}  Lv.${s.unlockLevel}\n${s.name}` : `${s.key}\n${s.name}`)
    t.setColor(s.locked ? '#5b6070' : s.ratio > 0 ? '#7b8095' : '#e6e6ea')
    t.setAlign('center')
  })
}

export function destroySkillBar(gfx: SkillBarGfx): void {
  gfx.g.destroy()
  for (const t of gfx.labels) t.destroy()
}
```

`client/ui/Hud.ts`：`HudView` 删 `hasSkill` 与 `skillCd`，加
`skillCds: number[]` 与 `castSlot: number`；删掉 `skillKey` 那个 Text，
改成持有一个 `SkillBarGfx`，`update` 里调 `drawSkillBar(...skillBarSlots(...))`。
蓄气条的 `castTime` 从 `castTimeOf(cls, v.castSlot)` 现取（原来是构造时取一次，
现在每招不同）。

- [ ] **Step 6: `GameScene` 接数字键**

```ts
-    if (this.keys.consumePress(KEY.skill)) this.pressSkill()
+    for (let i = 0; i < KEY.slots.length; i++) {
+      if (this.keys.consumePress(KEY.slots[i])) this.pressSlot(i)
+    }
```

```ts
-  private aiming = false
+  /** 正在瞄的槽位，没在瞄是 -1。**不能用布尔**：瞄准期间按另一个键会张冠李戴 */
+  private aimingSlot = -1

  private pressSlot(slot: number): void {
    const p = this.recon.local
    const move = moveOf(p.cls, slot)
    if (!move) return
    if (move.level > p.level) {
      this.notice(`${move.name} 需要 ${move.level} 级`)
      return
    }
    if (p.skillCds[slot] > 0) return
    // 需要玩家指方向或指落点的招式先进指示器
    const k = move.spec.kind
    if (k === 'ground_aoe' || k === 'line_aoe' || k === 'arrow_field' || k === 'trap_field') {
      this.aimingSlot = slot
      return
    }
    this.pendingCmd = { type: 'cast', slot }
  }
```

三处原来读 `this.aiming` 的地方改成 `this.aimingSlot >= 0`，
确认落点时发 `{ type: 'cast', slot: this.aimingSlot, x, y }` 再置 `-1`。

- [ ] **Step 7: 跑测试与出图**

```bash
npm run typecheck
npx vitest run tests/skillBar.test.ts tests/keys.test.ts
npm run build
```

```bash
npx tsx scripts/shot.mjs --cls jianshi --out /tmp/bar.png
```

> **本机注意**：`shot.mjs` 要起真实服务器，会撞 `better-sqlite3`（本机 Node 23
> 没有 win32 预编译包）。跑不了就跳过出图，靠单测 + Task 7 的 smoke 覆盖，
> 并在提交信息里如实写明没出图。

- [ ] **Step 8: 提交**

```bash
git add -A
git commit -m "feat: 技能栏与数字键 1~7

原作的快捷栏就是数字键，而 1~7 在这个 demo 里完全空着（Q/S/D/C/F2/Tab
都占着别的）。KEY.slots 的下标就是槽位。

PREVENT 的推导要摊平数组——KEY.slots 是个数组，不摊平的话七个数字键
一个都不在 PREVENT 里，到浏览器插件那侧就是一路放行（第 1 轮那个坑）。

skillBarSlots 是纯函数（和 statusIcons 的 iconRow、labels 的 stackLabels
同一个套路），所以「画什么」能在 node 环境单测。未解锁的格子也占位并显示
Lv.N：位置固定，玩家才能预期「5 级会在第 3 格」。

aiming 从布尔改成 aimingSlot——瞄准期间按另一个键会张冠李戴。"
```

---

## Task 6: 菜单技能页

**Files:**
- Modify: `client/ui/Menu.ts`、`client/scenes/GameScene.ts`
- Test: 无新增单测（这一页是字符串拼接，值钱的部分在 `describeSpec` 与
  `describeApplies`，它们已有测试）。验收靠 `shot.mjs --menu skill`。

- [ ] **Step 1: 改 `renderSkill`**

```ts
  private renderSkill(v: MenuView): string {
    const c = CLASSES[v.cls]
    const learned: string[] = []
    const locked: string[] = []
    c.moves.forEach((m, i) => {
      (m.level <= v.level ? learned : locked).push(this.card(m, String(i + 1), v.level))
    })
    return `<h3>${esc(c.name)} 的招式</h3>`
      + `<p class="sub">共 ${c.moves.length} 招，已学 ${learned.length} 招。`
      + `招式按等级解锁，照官方资料站的级别</p>`
      + this.card(c.attack, '右键', v.level)
      + (learned.length > 0 ? learned.join('') : '')
      + (locked.length > 0
        ? `<div class="note" style="margin:10px 0 6px">未解锁</div>` + locked.join('')
        : '')
  }

  private card(m: MoveDef, key: string, level: number): string {
    const d = describeSpec(m.spec)
    const power = 'dmgType' in m.spec
      ? (m.spec.dmgType === 'phys' ? '伤害吃武力' : '伤害吃智力')
      : '不吃属性'
    const lines = [
      `官方 ${m.official.level} 级`
      + (m.official.range === null ? '，官方未公布距离' : `，官方距离 ${m.official.range}`),
      `${d.proto}　${d.range}`,
      m.cd > 0 ? `冷却 ${m.cd} 秒　${power}` : power,
      ...(m.castTime > 0 ? [`蓄气 ${m.castTime} 秒`] : []),
      ...d.extra,
    ]
    const locked = m.level > level
    if (locked) lines.push(`未解锁 —— ${m.level} 级学会`)
    return `<div class="card"><div class="name${locked ? ' locked' : ''}">`
      + `[${key}] ${esc(m.name)}</div>`
      + lines.map((l) => `<div class="d" style="color:#8b90a0">${l}</div>`).join('')
      + `</div>`
  }
```

`MenuView` 里 `hasSkill` 删掉（Task 4 已删），`level` 已经有了。
`GameScene` 调 `menu.update` 的两处不用改（`level` 本来就在传）。

- [ ] **Step 2: 编译与出图**

```bash
npm run typecheck && npm run build
npx tsx scripts/shot.mjs --menu skill --cls jianshi --out /tmp/skillpage.png
```

（出图同样可能被 `better-sqlite3` 挡住，跳过就在提交信息里写明。）

- [ ] **Step 3: 提交**

```bash
git add -A
git commit -m "feat: 菜单技能页列出全部招式与解锁等级

已学与未解锁分两组，未解锁的压暗并显示「N 级学会」。
效果说明沿用 describeSpec + describeApplies，不写第二份文案。
蓄气秒数也列出来——阴阳士每一招都蓄气，这是它的职业特征。"
```

---

## Task 7: 端到端验收与文档

**Files:**
- Create: `scripts/smoke-moves.mjs`
- Modify: `README.md`、`scripts/shot.mjs`、`scripts/smoke-death.mjs`、`scripts/smoke-loot.mjs`、`scripts/smoke-skills.mjs`、`scripts/smoke-progress.mjs`

- [ ] **Step 1: 修 smoke 脚本里的失效引用**

`.mjs` 不过 typecheck，所以 `hasSkill` / `skillCd` / `manualFor` / `learn` 这类
删掉的东西不会被编译器抓住，得手工找：

```bash
grep -rn "hasSkill\|skillCd\b\|manual\|'learn'\|type: 'cast'" scripts/
```

逐个改：`p.hasSkill = true` → 改成把等级提上去（`p.level = 25` 并重算 `maxHp`）；
`{ type: 'cast' }` → `{ type: 'cast', slot: N }`；
`smoke-loot.mjs` 里秘籍解锁那几条断言删掉，改成「捡到秘籍只是进背包」。

- [ ] **Step 2: 写 `scripts/smoke-moves.mjs`**

照 `scripts/smoke-skills.mjs` 的结构（真实服务器 + 真实 WS 客户端）：

```js
// 多招式端到端验收：等级解锁、每招各自 CD、越界 slot 被拒。
import { startServer } from '../server/index.ts'
import WebSocket from 'ws'
import { CLASSES, skillsOf } from '../shared/classes.ts'

const h = await startServer(0, ':memory:')
const room = h.room
let failures = 0
const check = (label, pass, detail) => {
  if (!pass) failures++
  console.log(`${pass ? '✅' : '❌'} ${label}${detail ? '  ' + detail : ''}`)
}

function client(nickname, cls) {
  const ws = new WebSocket(`ws://127.0.0.1:${h.port}`)
  const st = { ws, id: null, seq: 0, snap: null }
  ws.on('open', () => ws.send(JSON.stringify({ t: 'join', nickname, cls })))
  ws.on('message', (d) => {
    const m = JSON.parse(d.toString())
    if (m.t === 'welcome') st.id = m.playerId
    if (m.t === 'snapshot') st.snap = m
  })
  return st
}
const send = (st, cmd) =>
  st.ws.send(JSON.stringify({ t: 'input', inputs: [{ seq: st.seq++, cmd }] }))
async function idle(st, ticks) {
  for (let t = 0; t < ticks; t++) {
    const batch = []
    for (let i = 0; i < 3; i++) batch.push({ seq: st.seq++, cmd: null })
    st.ws.send(JSON.stringify({ t: 'input', inputs: batch }))
    await new Promise((r) => setTimeout(r, 50))
  }
}

const js = client('剑侍甲', 'jianshi')
while (!js.id) await new Promise((r) => setTimeout(r, 20))
await idle(js, 2)
const p = room.players.get(js.id)
const m1 = room.mobs.get('m1')
p.x = m1.x - 30
p.y = m1.y

// 1 级：slot 0/1 能放（剑侍两个 1 级招），slot 2 不能（5 级）
check('1 级会两招', skillsOf('jianshi', 1).length === 2)
send(js, { type: 'attackTarget', id: 'm1' })
await idle(js, 1)
send(js, { type: 'cast', slot: 2 })
await idle(js, 2)
check('等级不够的槽位放不出来', js.snap.self.skillCds[2] === 0,
  `skillCds=${JSON.stringify(js.snap.self.skillCds)}`)

send(js, { type: 'cast', slot: 0 })
await idle(js, 2)
check('1 级能放 slot 0', js.snap.self.skillCds[0] > 0,
  `slot0 CD=${js.snap.self.skillCds[0]}`)
check('放 slot 0 不影响 slot 1 的 CD', js.snap.self.skillCds[1] === 0)

// 升到 25 级，全部解锁
p.level = 25
await idle(js, 2)
check('25 级会七招', skillsOf('jianshi', 25).length === 7)
p.skillCds.fill(0)
send(js, { type: 'cast', slot: 6 })
await idle(js, 2)
check('25 级能放 slot 6（剑荡八荒）', js.snap.self.skillCds[6] > 0)
check('剑荡八荒的 CD 是档位里的 10 秒',
  Math.abs(js.snap.self.skillCds[6] - CLASSES.jianshi.moves[6].cd) < 1,
  `CD=${js.snap.self.skillCds[6]}`)

// 越界 slot：协议层就该拒掉，连输入都不该被接受
const before = js.snap.self.skillCds.slice()
js.ws.send(JSON.stringify({ t: 'input', inputs: [{ seq: js.seq++, cmd: { type: 'cast', slot: 99 } }] }))
await idle(js, 3)
check('越界 slot 不产生任何效果',
  JSON.stringify(js.snap.self.skillCds.map((c) => c > 0)) ===
  JSON.stringify(before.map((c) => c > 0)))

js.ws.close()
await h.close()
console.log(failures === 0 ? '\n全部通过' : `\n${failures} 项失败`)
process.exit(failures === 0 ? 0 : 1)
```

- [ ] **Step 3: 跑它**

```bash
npx tsx scripts/smoke-moves.mjs
```

> **本机注意**：撞 `better-sqlite3`。跑不了就照第 1 轮的办法——部署后
> `scp` 到服务器、`docker cp` 进容器、`docker exec` 里跑（那边 Node 24）。
> **不要声称跑过了。**

- [ ] **Step 4: 更新 README**

- 「职业与招式」那一节整表重写：每职业列全部招式与级别
- 「操作」表里 `Q 技能` 改成 `1~7 技能栏`
- 「这不是什么」或新增一段说明：秘籍不再解锁技能，招式按等级解锁
- 「架构一句话」里判定原型从 8 种改成 **11 种**（加 ally_heal / dispel / trap_field）
- 测试一节的 smoke 清单加 `smoke-moves.mjs`
- 状态一节的表从 5 种扩到 11 种

- [ ] **Step 5: 跑全量**

```bash
npm run typecheck
npm test
npm run build
```

- [ ] **Step 6: 提交**

```bash
git add -A
git commit -m "test: 多招式端到端验收 + README

smoke-moves.mjs 覆盖三条：等级解锁（1 级放不出 5 级招）、每招各自 CD
（放 slot 0 不影响 slot 1）、越界 slot 不产生任何效果。

顺带修了四个 smoke 脚本里的失效引用：.mjs 不过 typecheck，所以
hasSkill / skillCd / manualFor / learn 这类删掉的东西编译器抓不住，得手工找。"
```

---

## Self-Review

**Spec 覆盖检查**

| Spec 节 | 实现于 |
|---|---|
| §1.1 目标（28 新招、键位、按级解锁、每招 CD、原型扩展） | Task 3、4、5 |
| §1.2 推后 5 招 | Task 3（那 5 招不在 `moves` 里） |
| §1.3 唤灵只有 3 招且 1~4 级没技能 | Task 3 的数据 + `tests/moves.test.ts` 一条专门的用例 |
| §2 `MoveDef` / `moves` | Task 3 |
| §2.1 升序 ⇒ 前缀 ⇒ 槽位稳定 | Task 3 Step 1 前三条测试 |
| §2.2 `castTime` 通用化 | Task 3（`MoveDef.castTime`）、Task 4（`castTimeOf(cls, slot)`） |
| §3 招式表 35 招 | Task 3 Step 4 全量数据 |
| §4 CD 档位 | Task 3 的注释 + 官方 4 招的测试 |
| §5 招式不进协议、`hasSkill` 删除、存档兼容 | Task 4 Step 3/6/7 |
| §6 `skillCds` | Task 4 Step 4/6/7 |
| §7 `cast.slot` 边界检查 | Task 4 Step 1/6 |
| §8 秘籍降级、`learn` 删除 | Task 4 Step 7/10 |
| §9 三个原型 + `castTime` | Task 2、Task 4 Step 3 |
| §10 六个新状态 + 叠层 + `moveMulOf` | Task 1 |
| §11 UI（技能栏、技能页、`aimingSlot`） | Task 5、6 |
| §12 测试策略 | Task 1/2/3/4/5/7 各自的测试步骤 |
| §13 受影响文件 | 与本计划 File Structure 一致 |
| §14 已知代价 | 逐条落在对应 Task 的提交信息里 |

**spec 没点出、计划里补上的四处**（读代码才发现）：

1. **`SimAction` 的 `skill` / `castDone` 要带 `slot`** ——
   服务端隔了几个子步才结算 `castDone`，不带槽位就不知道结算哪一招。
   连带 `PlayerState.castSlot`。
2. **`CastEvent.which` 要改成 `slot`** —— 客户端画特效要按槽位取 spec。
3. **`StepCtx` 的 `skillCd` 与 `castTime` 两个字段要删** ——
   它们现在按槽位从 `CLASSES` 现算，留着就是第二份出处。
4. **`clampToRange` 要抽出来** —— `applyGroundAoe` 与 `placeArrowField` 里
   各有一份一模一样的「夹回射程 + 钳进地图」，`trap_field` 是第三个调用点。
5. **`Keys.PREVENT` 的推导要摊平数组** —— `KEY.slots` 是数组，
   第 1 轮写的 `Object.values(KEY)` 会把整个数组当成一个 key 塞进 Set，
   七个数字键一个都进不去。这是本计划里最容易漏的一处。

**占位符扫描**：无 TBD / TODO。Task 2 Step 1 最后一条测试依赖 Task 3 的
`moves[0]`，已在引用块里写明「推荐整条留到 Task 3 再加」。

**类型一致性**：`MoveDef`（Task 3 定义）在 Task 4/5/6 只引用不重定义。
`skillBarSlots(cls, level, skillCds, castRemain, castSlot)` 的签名在
Task 5 的测试与实现之间一致。`resolvePlayerAction(room, p, slot, tx?, ty?)`
的签名在 Task 4 Step 7 与 Task 2 的测试之间一致（Task 2 的测试直接调
`applyAllyHeal` / `applyDispel` / `placeTrapField`，不经过 `resolvePlayerAction`，
所以不受签名变更影响）。`SkillSlotView` 的六个字段在测试与实现之间逐个对上。
