# 角色菜单与四属性系统 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 给 demo 加一个 DOM 菜单（人物 / 背包 / 技能三页），并把六职业的 maxHp / atk / attackCd 三组散落常数换成四条真属性（武力 / 智力 / 体质 / 敏捷）驱动的派生值。

**Architecture:** 新增 `shared/attrs.ts` 作为唯一属性出处：每职业一份 1 级属性向量 + 一份成长模板，`attrsOf(cls, level)` 是纯函数，派生公式先做整数运算再除。属性**不进协议**——`level` 已在 `PlayerNet` 里，两端各自算必然同值（和"路径不进协议"同一个论证）。`AttackSpec` 加 `dmgType`，伤害改读武力或智力。菜单是 DOM 覆盖层，沿用 `ChatBox` 已经确立的"文本类 UI 走原生 DOM"的先例。

**Tech Stack:** TypeScript / Phaser 3（渲染）/ 原生 DOM（菜单）/ Vitest / Node 26 本地、容器内 Node 24。

## Global Constraints

- **零重平衡**：任意等级派生出的 maxHp / 伤害 / 攻速必须与今天逐级计算的结果逐条相同。`tests/attrs.test.ts` 是这条的可执行凭证。
- **数值出处唯一**：`docs/superpowers/reference/qq-sanguo-official-data.md` 是数值的唯一出处，本次不新造平衡值，四条属性全部从现有常数反解。
- **不留悬空数据**：物理三职业智力 = 0、法系三职业武力 = 0。不给它们编无出处又无效果的数字（先例：commit `4e315ca` 删 `ProjKind.hanbingci`）。
- **协议不加字段**：`SelfNet` / `PlayerNet` / `ClientMsg` 一个字段都不加。
- **移速不吃属性**：`ClassConfig.speed` 保留为职业常数。理由见 spec 第 2.2 节。
- **敏捷每级 +0**：本次不做攻速膨胀。
- 本地跑 node 前必须 `unset -f node npm npx nvm` 并把 `/opt/homebrew/bin` 放进 PATH（nvm 的 shell 包装函数会让 node 直接报错）。
- 两条派生公式的**字面形式**必须是先整数后除：`(75 - minjie * 5) / 100`，不能写成 `0.75 - minjie * 0.05`（后者会差出一个最低位）。

---

### Task 1: `shared/attrs.ts` —— 属性表与派生公式

**Files:**
- Create: `shared/attrs.ts`
- Test: `tests/attrs.test.ts`

**Interfaces:**
- Consumes: `ClassId` from `shared/types`
- Produces:
  - `interface Attrs { wuli: number; zhili: number; tizhi: number; minjie: number }`
  - `type DmgType = 'phys' | 'magic'`
  - `ATTRS_BASE: Record<ClassId, Attrs>`
  - `ATTRS_GROWTH: Record<ClassId, Attrs>`
  - `attrsOf(cls: ClassId, level: number): Attrs`
  - `maxHpOf(a: Attrs): number`
  - `attackCdOf(a: Attrs): number`
  - `powerOf(a: Attrs, t: DmgType): number`
  - `mainAttrOf(cls: ClassId): 'wuli' | 'zhili'`

- [ ] **Step 1: 写失败的测试** `tests/attrs.test.ts`

```ts
import { describe, it, expect } from 'vitest'
import {
  ATTRS_BASE, ATTRS_GROWTH, attrsOf, attackCdOf, mainAttrOf, maxHpOf, powerOf,
} from '../shared/attrs'
import { CLASS_IDS } from '../shared/classes'
import type { ClassId } from '../shared/types'

/**
 * 转向四属性之前 shared/classes.ts 里的那 18 个数。**故意在这里再写一份**：
 * 派生公式或属性向量被手改了，这张表会立刻抓住。这就是 spec 第 2.4 节
 * 「零重平衡」那条硬约束的可执行凭证。
 */
const BEFORE: Record<ClassId, { maxHp: number; atk: number; attackCd: number }> = {
  jianshi: { maxHp: 120, atk: 12, attackCd: 0.35 },
  haojie: { maxHp: 160, atk: 15, attackCd: 0.6 },
  yinyangshi: { maxHp: 90, atk: 10, attackCd: 0.5 },
  xianshushi: { maxHp: 100, atk: 8, attackCd: 0.5 },
  huanling: { maxHp: 110, atk: 9, attackCd: 0.4 },
  youxia: { maxHp: 95, atk: 13, attackCd: 0.55 },
}

describe('四属性派生', () => {
  it('六职业 1 级的派生结果与转向前的常数逐条相同', () => {
    for (const id of CLASS_IDS) {
      const a = attrsOf(id, 1)
      expect(maxHpOf(a)).toBe(BEFORE[id].maxHp)
      expect(attackCdOf(a)).toBe(BEFORE[id].attackCd)
      expect(powerOf(a, mainAttrOf(id) === 'wuli' ? 'phys' : 'magic')).toBe(BEFORE[id].atk)
    }
  })

  it('派生值与字面量是同一个 double —— 公式先整数后除', () => {
    // 写成 0.75 - 8*0.05 会得到 0.35000000000000003
    expect(attackCdOf(attrsOf('jianshi', 1))).toBe(0.35)
    expect(attackCdOf(attrsOf('haojie', 1))).toBe(0.6)
  })

  it('逐级成长复现转向前的 +20 血 / +3 攻', () => {
    for (const id of CLASS_IDS) {
      const t: 'phys' | 'magic' = mainAttrOf(id) === 'wuli' ? 'phys' : 'magic'
      for (let lv = 1; lv <= 12; lv++) {
        const a = attrsOf(id, lv)
        expect(maxHpOf(a)).toBe(BEFORE[id].maxHp + (lv - 1) * 20)
        expect(powerOf(a, t)).toBe(BEFORE[id].atk + (lv - 1) * 3)
      }
    }
  })

  it('敏捷不随等级涨 —— 本次不做攻速膨胀', () => {
    for (const id of CLASS_IDS) {
      expect(ATTRS_GROWTH[id].minjie).toBe(0)
      expect(attackCdOf(attrsOf(id, 30))).toBe(attackCdOf(attrsOf(id, 1)))
    }
  })

  it('非主属性恒为 0 —— 不造既无出处又无效果的摆设数字', () => {
    for (const id of CLASS_IDS) {
      const other = mainAttrOf(id) === 'wuli' ? 'zhili' : 'wuli'
      expect(ATTRS_BASE[id][other]).toBe(0)
      expect(ATTRS_GROWTH[id][other]).toBe(0)
      expect(attrsOf(id, 40)[other]).toBe(0)
    }
  })

  it('物理三职业吃武力，法系三职业吃智力', () => {
    expect(mainAttrOf('jianshi')).toBe('wuli')
    expect(mainAttrOf('haojie')).toBe('wuli')
    expect(mainAttrOf('youxia')).toBe('wuli')
    expect(mainAttrOf('yinyangshi')).toBe('zhili')
    expect(mainAttrOf('xianshushi')).toBe('zhili')
    expect(mainAttrOf('huanling')).toBe('zhili')
  })

  it('1 级以下夹回 1 级，不出现负成长', () => {
    expect(attrsOf('jianshi', 0)).toEqual(attrsOf('jianshi', 1))
    expect(attrsOf('jianshi', -5)).toEqual(attrsOf('jianshi', 1))
  })
})
```

- [ ] **Step 2: 跑测试确认失败**

```bash
unset -f node npm npx nvm; export PATH=/opt/homebrew/bin:$PATH
npx vitest run tests/attrs.test.ts
```

Expected: FAIL — `Failed to resolve import "../shared/attrs"`

- [ ] **Step 3: 写 `shared/attrs.ts`**

```ts
import type { ClassId } from './types'

/**
 * 四条基础属性。武力 / 智力 两个名字有官方依据（技能文本「衰弱（武力智力 −5）」、
 * 「虚弱（全属性 −3）」反推）；体质 / 敏捷 **无官方出处，是 demo 自创的**，
 * 出处就是 docs/superpowers/specs/2026-08-21-character-menu-attributes-design.md。
 *
 * 官方《人物属性》页只公布一条规则：「初始属性由系统根据职业特色固定分配……
 * 玩家不能进行相关操作」，没有任何点数表。所以下面的数**全部是从转向前
 * shared/classes.ts 里的 maxHp / atk / attackCd 反解出来的**，不是新造的平衡值。
 */
export interface Attrs {
  wuli: number
  zhili: number
  tizhi: number
  minjie: number
}

/** 伤害类型。招式自己带，不是职业带 —— 见 AttackSpec.dmgType */
export type DmgType = 'phys' | 'magic'

/**
 * 派生公式。**一律先做整数运算再除**，和 shared/pathfind.ts 那套「整数化」
 * 同一个理由：`(75 - 8 * 5) / 100` 与字面量 `0.35` 是同一个 double
 * （IEEE 除法正确舍入），写成 `0.75 - 8 * 0.05` 会得到 0.35000000000000003，
 * 攻速就会和转向前差出一个最低位。
 */
const HP_BASE = 40
const HP_PER_TIZHI = 5
const CD_BASE_CENTI = 75
const CD_PER_MINJIE_CENTI = 5

/** 生命上限 = 40 + 体质 × 5 */
export function maxHpOf(a: Attrs): number {
  return HP_BASE + a.tizhi * HP_PER_TIZHI
}

/** 攻速间隔（秒）= (75 − 敏捷 × 5) / 100 */
export function attackCdOf(a: Attrs): number {
  return (CD_BASE_CENTI - a.minjie * CD_PER_MINJIE_CENTI) / 100
}

/** 一次出招的伤害基数：物理招式吃武力，法术招式吃智力 */
export function powerOf(a: Attrs, t: DmgType): number {
  return t === 'phys' ? a.wuli : a.zhili
}

/**
 * 1 级属性向量。反解自转向前的常数，六职业全部落在整数上：
 *
 *   职业     武力 智力 体质 敏捷   校验
 *   剑侍      12   0   16   8    40+80=120 · 12 · (75−40)/100=0.35
 *   豪杰      15   0   24   3    160 · 15 · 0.60
 *   阴阳士     0  10   10   5    90 · 10 · 0.50
 *   仙术士     0   8   12   5    100 · 8 · 0.50
 *   唤灵       0   9   14   7    110 · 9 · 0.40
 *   游侠      13   0   11   4    95 · 13 · 0.55
 *
 * 非主属性写 0 是有意的：给剑侍编一个非零智力等于造一个既无官方出处、
 * 又不参与任何结算的摆设数字。人物页把 0 渲染成「本职业无法术招式」。
 */
export const ATTRS_BASE: Record<ClassId, Attrs> = {
  jianshi: { wuli: 12, zhili: 0, tizhi: 16, minjie: 8 },
  haojie: { wuli: 15, zhili: 0, tizhi: 24, minjie: 3 },
  yinyangshi: { wuli: 0, zhili: 10, tizhi: 10, minjie: 5 },
  xianshushi: { wuli: 0, zhili: 8, tizhi: 12, minjie: 5 },
  huanling: { wuli: 0, zhili: 9, tizhi: 14, minjie: 7 },
  youxia: { wuli: 13, zhili: 0, tizhi: 11, minjie: 4 },
}

/**
 * 每级成长。主属性 +3 精确复现转向前的 LEVELUP_ATK_GAIN = 3；
 * 体质 +4 乘上 HP_PER_TIZHI = 5 正好是 LEVELUP_HP_GAIN = 20。
 *
 * 敏捷 +0 是有意的：转向前升级不涨攻速，给它成长就是一次有意的攻速膨胀，
 * 需要重新验收六个职业的手感，不在本次范围内。
 */
export const ATTRS_GROWTH: Record<ClassId, Attrs> = {
  jianshi: { wuli: 3, zhili: 0, tizhi: 4, minjie: 0 },
  haojie: { wuli: 3, zhili: 0, tizhi: 4, minjie: 0 },
  yinyangshi: { wuli: 0, zhili: 3, tizhi: 4, minjie: 0 },
  xianshushi: { wuli: 0, zhili: 3, tizhi: 4, minjie: 0 },
  huanling: { wuli: 0, zhili: 3, tizhi: 4, minjie: 0 },
  youxia: { wuli: 3, zhili: 0, tizhi: 4, minjie: 0 },
}

/** 该职业吃哪条主属性。技能页与人物页据此决定怎么标注那条 0 */
export function mainAttrOf(cls: ClassId): 'wuli' | 'zhili' {
  return ATTRS_BASE[cls].wuli > 0 ? 'wuli' : 'zhili'
}

/**
 * 某职业某等级的四条属性。纯函数、只吃 (cls, level)，所以
 * **属性不进协议**：level 已经在 PlayerNet 里，两端各自算必然同值。
 * 这和「路径不进协议」是同一个论证。
 */
export function attrsOf(cls: ClassId, level: number): Attrs {
  const b = ATTRS_BASE[cls]
  const g = ATTRS_GROWTH[cls]
  const n = Math.max(0, Math.floor(level) - 1)
  return {
    wuli: b.wuli + g.wuli * n,
    zhili: b.zhili + g.zhili * n,
    tizhi: b.tizhi + g.tizhi * n,
    minjie: b.minjie + g.minjie * n,
  }
}
```

- [ ] **Step 4: 跑测试确认通过**

```bash
npx vitest run tests/attrs.test.ts
```

Expected: PASS，7 个用例全绿

- [ ] **Step 5: 提交**

```bash
git add shared/attrs.ts tests/attrs.test.ts
git commit -m "feat: 四属性表与派生公式，数值全部从现有常数反解"
```

---

### Task 2: 把 CLASSES 的三组常数换成属性驱动

**Files:**
- Modify: `shared/classes.ts`（`ClassConfig` 删 `maxHp` / `atk` / `attackCd`，加 `attrs` / `growth` 的引用方式：直接从 `attrs.ts` 读，不在 CLASSES 里重复一份）
- Modify: `shared/types.ts:78-113`（`PlayerState` 删 `atk`）
- Modify: `shared/constants.ts:59-60`（删 `LEVELUP_HP_GAIN` / `LEVELUP_ATK_GAIN`）
- Modify: `server/room.ts:31-43`（`newPlayer` 从属性算 hp/maxHp）
- Modify: `server/net.ts:104-108`（重连时从 `attrsOf` 重算 maxHp）
- Modify: `server/combatResolve.ts:25-39`（升级从 `attrsOf` 重算）
- Modify: `server/loop.ts:59-66`（`ctx.attackCd` 改派生）
- Modify: `client/net/Reconciler.ts:57-67`（同上）
- Modify: `client/scenes/GameScene.ts:393-411`（`netToState` 不再填 `atk`）
- Modify: `tests/classes.test.ts:56-71`（断言派生值）
- Modify: `tests/server.progress.test.ts:7,67-68`（断言派生值）

**Interfaces:**
- Consumes: Task 1 的 `attrsOf` / `maxHpOf` / `attackCdOf`
- Produces: `CLASSES[cls]` 不再有 `maxHp` / `atk` / `attackCd`；`PlayerState` 不再有 `atk`

- [ ] **Step 1: 改 `shared/classes.ts`**

`ClassConfig` 里删掉 `maxHp: number` / `atk: number` / `attackCd: number` 三行，六个职业字面量里删掉对应的三个值（`skillCd` 与 `speed` 留下）。在接口注释里写明这三个值现在从 `shared/attrs.ts` 派生。

保留 `damageOf(atk, dmgMul)` 不动——它的第一个参数从"玩家的 atk 字段"变成"powerOf 的返回值"，签名不用改。

- [ ] **Step 2: 让 `attackCdOf` 有一个吃 ClassId 的便捷重载**

在 `shared/classes.ts` 末尾（`attackRangeOf` 旁边）加：

```ts
/** 该职业该等级的攻速间隔。stepPlayer 的 ctx.attackCd 用它 */
export function attackCdFor(cls: ClassId, level: number): number {
  return attackCdOf(attrsOf(cls, level))
}

/** 该职业该等级的物理/法术伤害基数 */
export function powerFor(cls: ClassId, level: number, t: DmgType): number {
  return powerOf(attrsOf(cls, level), t)
}

/** 该职业该等级的生命上限 */
export function maxHpFor(cls: ClassId, level: number): number {
  return maxHpOf(attrsOf(cls, level))
}
```

- [ ] **Step 3: 改各个调用点**

- `server/room.ts` `newPlayer`：`hp: maxHpFor(cls, 1), maxHp: maxHpFor(cls, 1)`，删掉 `atk: c.atk` 一行。
- `server/net.ts`：`p.maxHp = maxHpFor(p.cls, saved.level)`，删掉 `p.atk = ...` 那一行，并从 import 里去掉 `LEVELUP_*` 与不再用到的 `CLASSES`。
- `server/combatResolve.ts` `grantExp`：把 `p.maxHp += LEVELUP_HP_GAIN` / `p.atk += LEVELUP_ATK_GAIN` 两行换成一行 `p.maxHp = maxHpFor(p.cls, p.level)`。
- `server/loop.ts` 与 `client/net/Reconciler.ts`：`attackCd: cfg.attackCd` → `attackCd: attackCdFor(p.cls, p.level)`。
- `client/scenes/GameScene.ts` `netToState`：删掉 `atk: CLASSES[net.cls].atk`。

- [ ] **Step 4: 改两处测试**

`tests/classes.test.ts` 的「spec 的属性数值逐条对上」用例：表头改成 `speed, skillCd`，maxHp/atk/attackCd 三项挪走（它们已由 `tests/attrs.test.ts` 用同一批黄金值守着，不重复写第三份）。

`tests/server.progress.test.ts`：`import { expToNext }`（去掉 `LEVELUP_*`），断言改成

```ts
expect(p.maxHp).toBe(maxHpFor('jianshi', 2))
expect(p.maxHp).toBe(120 + 20)   // 与转向前逐条相同
expect(p.hp).toBe(p.maxHp)
```

- [ ] **Step 5: typecheck + 全量测试**

```bash
npx tsc --noEmit && npx vitest run
```

Expected: typecheck 无输出；全部测试通过

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "refactor: maxHp/atk/attackCd 改由四属性派生，删掉 LEVELUP_* 与 PlayerState.atk"
```

---

### Task 3: `AttackSpec` 加 `dmgType`，伤害改读武力或智力

**Files:**
- Modify: `shared/classes.ts`（6 个带伤害的原型各加必填 `dmgType`，六职业字面量各填两处）
- Modify: `server/combatResolve.ts`（6 处 `damageOf(p.atk, ...)`）
- Test: `tests/combat.test.ts`（加两条）

**Interfaces:**
- Consumes: Task 1 的 `powerOf` / `DmgType`，Task 2 的 `powerFor`
- Produces: `AttackSpec` 的 `targeted` / `self_aoe` / `projectile` / `ground_aoe` / `line_aoe` / `arrow_field` 六个成员都有 `dmgType: DmgType`；`ally_regen` / `ally_area` 没有

- [ ] **Step 1: 写失败的测试**（追加到 `tests/combat.test.ts`）

```ts
describe('伤害类型', () => {
  it('六个带伤害的原型都标了 dmgType，两个治疗原型没有', () => {
    for (const id of CLASS_IDS) {
      for (const spec of [CLASSES[id].attack, CLASSES[id].skill]) {
        if (spec.kind === 'ally_regen' || spec.kind === 'ally_area') {
          expect('dmgType' in spec).toBe(false)
        } else {
          expect(spec.dmgType === 'phys' || spec.dmgType === 'magic').toBe(true)
        }
      }
    }
  })

  it('物理三职业的招式是物理，法系三职业的是法术', () => {
    expect((CLASSES.jianshi.attack as { dmgType: string }).dmgType).toBe('phys')
    expect((CLASSES.haojie.skill as { dmgType: string }).dmgType).toBe('phys')
    // 箭阵射的也是箭
    expect((CLASSES.youxia.skill as { dmgType: string }).dmgType).toBe('phys')
    expect((CLASSES.yinyangshi.attack as { dmgType: string }).dmgType).toBe('magic')
    // 铃鸣是法铃音波
    expect((CLASSES.huanling.attack as { dmgType: string }).dmgType).toBe('magic')
    expect((CLASSES.xianshushi.attack as { dmgType: string }).dmgType).toBe('magic')
  })

  it('伤害基数取的是本职业的主属性 —— 非主属性是 0，取错就是 0 伤害', () => {
    for (const id of CLASS_IDS) {
      for (const spec of [CLASSES[id].attack, CLASSES[id].skill]) {
        if (spec.kind === 'ally_regen' || spec.kind === 'ally_area') continue
        expect(powerFor(id, 1, spec.dmgType)).toBeGreaterThan(0)
      }
    }
  })
})
```

- [ ] **Step 2: 跑测试确认失败**

```bash
npx vitest run tests/combat.test.ts
```

Expected: FAIL — `dmgType` 不存在于 AttackSpec

- [ ] **Step 3: 加字段**

`shared/classes.ts` 的六个联合成员各加 `dmgType: DmgType`，六职业字面量按下表填：

| 职业 | 普攻 | 技能 |
|---|---|---|
| 剑侍 / 豪杰 / 游侠 | `'phys'` | `'phys'` |
| 阴阳士 / 唤灵 | `'magic'` | `'magic'` |
| 仙术士 | `'magic'` | 治疗，不填 |

- [ ] **Step 4: 改 `server/combatResolve.ts` 的 6 处**

每处 `damageOf(p.atk, spec.dmgMul)` 换成 `damageOf(powerFor(p.cls, p.level, spec.dmgType), spec.dmgMul)`。

`applyAllyRegen` 的 `spec.amount` **不动**——官方原文是「每 3 秒生命值回复 70 点」的定值，加缩放反而不还原。

- [ ] **Step 5: 全量测试 + typecheck**

```bash
npx tsc --noEmit && npx vitest run
```

Expected: 全绿，且伤害数值与转向前逐条相同（`tests/server.combat.test.ts` 会验）

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "feat: AttackSpec 加 dmgType，物理招式吃武力、法术招式吃智力"
```

---

### Task 4: 菜单外壳 + 人物页

**Files:**
- Create: `client/ui/Menu.ts`
- Modify: `client/index.html`（加 `#menu` 骨架与样式）
- Modify: `client/input/Keys.ts`（`chatActive` → `uiActive`，白名单加 `Tab`）
- Modify: `client/ui/ChatBox.ts`（跟着改名）
- Modify: `client/scenes/GameScene.ts`（挂 Menu、接键）

**Interfaces:**
- Consumes: Task 1 的 `attrsOf` / `maxHpOf` / `attackCdOf` / `mainAttrOf`；`CLASSES`；`SelfNet`
- Produces:
  - `class Menu { constructor(keys: Keys, send: (m: ClientMsg) => void); get isOpen(): boolean; toggle(tab?: MenuTab): void; open(tab: MenuTab): void; close(): void; update(v: MenuView): void }`
  - `type MenuTab = 'char' | 'bag' | 'skill'`
  - `interface MenuView { cls: ClassId; nickname: string; level: number; exp: number; expNext: number; hp: number; maxHp: number; wuzhu: number; hasSkill: boolean; inventory: InventorySlot[] }`

- [ ] **Step 1: `client/index.html` 加骨架**

`#chat-input` 后面加：

```html
<div id="menu" hidden>
  <div id="menu-tabs">
    <button type="button" data-tab="char">人物</button>
    <button type="button" data-tab="bag">背包</button>
    <button type="button" data-tab="skill">技能</button>
    <button type="button" id="menu-close">✕</button>
  </div>
  <div id="menu-body"></div>
</div>
```

样式（跟随现有配色 `#11141c` / `#3a3f4b` / `#e8c86a`）：定宽 420px、居中偏上、`z-index: 30`、`#menu[hidden]{display:none}`（和 `#join[hidden]` 同一个坑，必须显式写）。

- [ ] **Step 2: `Keys.ts` 泛化输入闸**

`chatActive` 改名 `uiActive`；`onDown` 的白名单从 `{chat, cancel}` 扩成 `{chat, cancel, menu, bag}`；`PREVENT` 加 `'Tab'`（否则浏览器移动焦点）；`KEY` 加 `menu: 'Tab'`。

- [ ] **Step 3: 写 `client/ui/Menu.ts`**

一个类，三张页各一个私有 `renderX(): string` 返回 HTML 字符串，`update()` 只在打开时重绘当前页。人物页内容：

```
剑侍 · 昵称  Lv.3
生命 120/160    经验 40/300    五铢 128

武力 18   → 物理伤害 18
智力  0   → 本职业无法术招式
体质 24   → 生命上限 160
敏捷  8   → 攻速间隔 0.35s

移速 220     普攻射程 60       ← 这两项来自职业，不由属性驱动
```

文本一律用 `textContent` 或手写转义后再拼 HTML——昵称是玩家可控的字符串，直接塞 `innerHTML` 就是 XSS。昵称已由 `validNickname` 限成中文/字母/数字/下划线，但**不能依赖上游校验**，这里独立转义。

- [ ] **Step 4: `GameScene` 挂上**

`create()` 里 `this.menu = new Menu(this.keys, (m) => this.conn.send(m))`；`update()` 的按键段加 `if (this.keys.consumePress(KEY.menu)) this.menu.toggle()`；HUD 更新那一段后面加 `this.menu.update({...})`。

- [ ] **Step 5: 手动验证**

```bash
npx tsc --noEmit
npx tsx scripts/shot.mjs --menu char
```

Expected: 截图里出现人物页，四条属性与派生结果都在

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "feat: DOM 菜单外壳与人物页，输入闸从 chatActive 泛化成 uiActive"
```

---

### Task 5: 背包页（迁移 + 点击使用），删掉 Phaser 版

**Files:**
- Modify: `client/ui/Menu.ts`
- Delete: `client/ui/Inventory.ts`
- Modify: `client/scenes/GameScene.ts`（去掉 `bag`，`F2` 改成开菜单的背包页）

- [ ] **Step 1: 背包页渲染**

8 格 + 五铢一行。每格 `<button data-slot="N">`，消耗品可点，材料/空格 `disabled`。点击发 `{ t: 'useItem', slot: N }`——**协议已有这条消息，服务端零改动**。

- [ ] **Step 2: `F2` 改成开背包页**

`GameScene` 里 `if (this.keys.consumePress(KEY.bag)) this.menu.toggle('bag')`，删掉 `this.bag` 字段与 `InventoryPanel` 的 import。

- [ ] **Step 3: 删文件**

```bash
git rm client/ui/Inventory.ts
```

- [ ] **Step 4: 验证**

```bash
npx tsc --noEmit && npx vitest run && npx tsx scripts/shot.mjs --menu bag
```

Expected: 全绿；截图里 8 格背包在菜单里

- [ ] **Step 5: 提交**

```bash
git add -A && git commit -m "feat: 背包页进菜单、消耗品可点击使用，删掉 Phaser 版 InventoryPanel"
```

---

### Task 6: 技能页

**Files:**
- Modify: `client/ui/Menu.ts`
- Create: `client/ui/skillInfo.ts`（把 `AttackSpec` 翻成人话的纯函数，便于单测）
- Test: `tests/skillInfo.test.ts`

**Interfaces:**
- Produces: `describeSpec(spec: AttackSpec): { proto: string; range: string; extra: string[] }`、`OFFICIAL_LEVEL: Record<ClassId, { attack: number; skill: number | null }>`

- [ ] **Step 1: 写失败的测试**

```ts
import { describe, it, expect } from 'vitest'
import { describeSpec } from '../client/ui/skillInfo'
import { CLASSES, CLASS_IDS } from '../shared/classes'

describe('招式说明', () => {
  it('八种原型每种都有中文说明与射程数字', () => {
    const seen = new Set<string>()
    for (const id of CLASS_IDS) {
      for (const spec of [CLASSES[id].attack, CLASSES[id].skill]) {
        const d = describeSpec(spec)
        expect(d.proto.length).toBeGreaterThan(0)
        expect(d.range).toMatch(/\d/)
        seen.add(spec.kind)
      }
    }
    // 当前实现用到 7 种（ally_area 没人用）
    expect(seen.size).toBe(7)
  })

  it('射程数字现算自 spec，不写死', () => {
    // 白羽箭 maxRange 264，全场最远
    expect(describeSpec(CLASSES.youxia.attack).range).toContain('264')
    // 剑荡八荒是自身圆，半径 60
    expect(describeSpec(CLASSES.jianshi.skill).range).toContain('60')
  })

  it('霸王斧的 2 秒昏迷、灵脉结络的减速都进了 extra', () => {
    expect(describeSpec(CLASSES.haojie.skill).extra.join()).toContain('昏迷')
    expect(describeSpec(CLASSES.huanling.skill).extra.join()).toContain('减速')
  })
})
```

- [ ] **Step 2: 跑测试确认失败**

Expected: FAIL — 模块不存在

- [ ] **Step 3: 实现 `describeSpec`**

`switch (spec.kind)` 八个分支各返回原型名（"锁定必中" / "自身圆形群攻" / "追踪弹道" / "点地圆形群攻·需蓄气" / "前方线形群攻" / "阵法·自动攻击" / "己方单体再生" / "群体瞬回"）、射程字符串、以及 stun/slow/knockback/interval 之类的附加说明。**射程一律从 spec 现算，不写死**——沿用 `Effects.ts` 那条铁律。

- [ ] **Step 4: 技能页渲染**

普攻与技能各一张卡：招式名 / 官方级别与距离（官方数写在 `tests/classes.test.ts` 的 `OFFICIAL` 表里，这里独立写一份并在注释里指向 reference 文档）/ ×0.8 后的实际值 / CD / 原型 / 伤害类型吃哪条属性 / 未习得时提示缺哪本秘籍（`manualFor(cls)` + `itemName`）。

- [ ] **Step 5: 验证**

```bash
npx tsc --noEmit && npx vitest run && npx tsx scripts/shot.mjs --menu skill
```

- [ ] **Step 6: 提交**

```bash
git add -A && git commit -m "feat: 技能页，招式说明全部现算自 AttackSpec"
```

---

### Task 7: `shot.mjs --menu` 与文档同步

**Files:**
- Modify: `scripts/shot.mjs`（加 `--menu char|bag|skill`）
- Modify: `README.md`（键位表 + 架构一节提属性层）
- Modify: `client/index.html` 的 `#hint`

- [ ] **Step 1: `shot.mjs` 加参数**

`--menu <tab>`：进场后走真实输入路径按一次 `Tab`（或直接调 `window.__menu.open(tab)` 把手），等一帧再截图。挂把手的方式与 `window.__game` 一致。

- [ ] **Step 2: 键位表同步**

README 的操作表加一行 `菜单 | Tab（人物 / 背包 / 技能三页，F2 直接开到背包）`，`#hint` 第二行把 `F2 背包` 改成 `Tab 菜单　F2 背包`。这个仓库有过 hint 与实际键位长期不符的前科（`index.html` 里那段注释记着）。

- [ ] **Step 3: README 架构一节**

补一句：四条属性集中在 `shared/attrs.ts`，`attrsOf(cls, level)` 是纯函数所以**属性不进协议**，和「路径不进协议」同一个论证。

- [ ] **Step 4: 提交**

```bash
git add -A && git commit -m "docs: 同步键位表与架构说明，shot.mjs 加 --menu"
```

---

### Task 8: 全量验收、部署、推送

- [ ] **Step 1: 全量测试**

```bash
unset -f node npm npx nvm; export PATH=/opt/homebrew/bin:$PATH
npx tsc --noEmit && npx vitest run
```

- [ ] **Step 2: 端到端脚本（属性改动会碰的三条）**

```bash
npx tsx scripts/smoke.mjs
npx tsx scripts/smoke-progress.mjs
npx tsx scripts/smoke-loot.mjs
npx tsx scripts/smoke-save.mjs
npx tsx scripts/smoke-skills.mjs
```

Expected: 五条全部打印通过。`smoke-progress` 是"零重平衡"在真实链路上的凭证。

- [ ] **Step 3: 三张菜单截图**

```bash
npx tsx scripts/shot.mjs --menu char
npx tsx scripts/shot.mjs --menu bag
npx tsx scripts/shot.mjs --menu skill
```

- [ ] **Step 4: 部署**（步骤照 `deploy/README.md`，`BUILD_PROXY` 不能省）

```bash
git archive --format=tar HEAD | gzip > /tmp/nb-sg-src.tar.gz
ssh root@120.48.178.102 'mkdir -p /root/nb-sg && rm -rf /root/nb-sg/*'
scp /tmp/nb-sg-src.tar.gz root@120.48.178.102:/root/nb-sg/
ssh root@120.48.178.102 'cd /root/nb-sg && tar xzf nb-sg-src.tar.gz && rm nb-sg-src.tar.gz'
ssh root@120.48.178.102 'cd /root/nb-sg && BUILD_PROXY=http://172.17.0.1:7890 docker compose -f deploy/docker-compose.yml build'
ssh root@120.48.178.102 'cd /root/nb-sg && docker compose -f deploy/docker-compose.yml up -d'
node scripts/verify-deploy.mjs http://120.48.178.102/sg/
```

- [ ] **Step 5: 推送**

```bash
git push origin master
```

---

## Self-Review

**Spec 覆盖**：spec 第 2 节 → Task 1+2；第 3 节 → Task 3；第 4.1/4.2 节 → Task 4/5/6；4.3 键位与输入闸 → Task 4 Step 2；4.4 删 Inventory.ts → Task 5；第 5 节验收 → Task 1/3/6 的测试 + Task 7 的 `--menu` + Task 8。spec 第 6 节「明确不做」不需要任务。

**类型一致性**：`attrsOf` / `maxHpOf` / `attackCdOf` / `powerOf` / `mainAttrOf` 在 Task 1 定义，Task 2 的三个便捷函数 `maxHpFor` / `attackCdFor` / `powerFor` 都建立在它们上；Task 3 只用 `powerFor`；Task 4/6 用 `attrsOf` + 派生函数。`DmgType` 在 `attrs.ts` 定义、`classes.ts` 引用，没有第二处定义。
