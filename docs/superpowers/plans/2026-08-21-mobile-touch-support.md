# 手机端适配 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 手机浏览器打开 `http://example.com/sg/` 就能完整玩——虚拟摇杆移动、自动索敌普攻、拖动瞄准放技能、拾取吃药背包聊天，横竖屏都支持。

**Architecture:** 三条独立的改动线。①模拟层加一种新命令 `moveDir`（0..255 量化整数），与现有 `path` 互斥，落点判定复用 `settle` 的同一套网格。②UI 从 `GameScene` 迁进一个独立的 `UiScene`，它的相机 zoom 恒为 1，因此不受主相机缩放影响。③新增 `Touch` 输入层，与 `Keys` 在 `Actions` 合流，`GameScene` 里不出现任何 `if (isMobile)`。

**Tech Stack:** TypeScript、Phaser 3、Vitest、原生 WebSocket、CDP（截图与触摸事件）

Spec：`docs/superpowers/specs/2026-08-21-mobile-touch-support-design.md`

## Global Constraints

- **Node 26**（`/opt/homebrew/bin`）。每条命令前先 `unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH`。
- **模拟层必须是纯函数**：`shared/` 下不引用任何环境 API，不碰 `Math.random` 与时钟。
- **预测与和解必须逐位一致**：任何进协议的输入不得携带浮点。方向一律是 0..255 整数。
- **`Y_SCALE = 0.6` 一个字都不改**，且只有 `client/render/project.ts` 知道它。
- **特效几何一律从 `CLASSES[cls]` 的 `AttackSpec` 现算**，不写死半径与射程。
- **世界里的圆在屏幕上必须画成椭圆**（走 `project.ts` 的 `fillWorldCircle` / `strokeWorldCircle`）。
- **触屏按钮命中框 ≥ 44 CSS px**（Apple HIG 最小可点尺寸）。
- **桌面端观感零变化**：相机 zoom 恒为 1、`FX_SCALE` 恒为 1、UI 迁 Scene 后坐标不变。
- 基线：`npm test` 313 个测试全绿、`npm run typecheck` 通过。每个 Task 结束时都必须仍然全绿。
- 提交信息用中文，说清「为什么」而不只是「做了什么」，末尾带
  `Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>`。

---

## File Structure

新增：

| 文件 | 职责 |
|---|---|
| `client/input/Touch.ts` | 触点 → 意图。按 `pointerId` 记账，按下时判定一次角色并锁定 |
| `client/input/Actions.ts` | 把 `Keys` 的键盘边沿与 `Touch` 的按钮边沿合流成一个源 |
| `client/ui/layout.ts` | 布局与缩放的**纯函数**（相机 zoom、uiScale、按钮矩形）。不引用 Phaser，可直接单测 |
| `client/ui/TouchControls.ts` | 摇杆与按钮的 Phaser 绘制 + 命中测试 |
| `client/scenes/UiScene.ts` | 独立 UI Scene，相机 zoom 恒 1。持有 Hud / InventoryPanel / TouchControls / notices |
| `tests/sim.movedir.test.ts` | 摇杆移动：滑墙、不穿墙、松手停、量化确定性 |
| `tests/reconciler.movedir.test.ts` | 摇杆的预测与和解，含 `SelfNet.moveDir` 那条发散回归 |
| `tests/ui.layout.test.ts` | 布局纯函数 |
| `scripts/smoke-touch.mjs` | 真浏览器 + 真触摸事件的端到端 |

改动：

| 文件 | 改什么 |
|---|---|
| `shared/types.ts` | `Command += moveDir`；`PlayerState += moveDir` |
| `shared/sim.ts` | `quantizeDir` / `dirVector` / `canStand` / `slide`；`applyCommand` 加分支；`advance` 分流；追击段跳过 |
| `shared/protocol.ts` | `SelfNet += moveDir`；`parseCommand` 加校验 |
| `server/room.ts` | 新玩家的 `moveDir: null` |
| `server/loop.ts` | `buildSnapshot` 的 `self` 带上 `moveDir` |
| `client/net/Reconciler.ts` | `base.moveDir = self.moveDir`（一行） |
| `client/main.ts` | `Scale.RESIZE`、DPR 封顶、启动 `UiScene` |
| `client/scenes/GameScene.ts` | UI 迁出、接 `Actions`、相机 zoom、可视矩形索敌、出画箭头 |
| `client/ui/Hud.ts` | `layout()`，尺寸从 `uiScale` 派生 |
| `client/ui/Inventory.ts` | `layout()`，窄屏居中浮层 |
| `client/render/project.ts` | `visibleWorldRect()` |
| `client/render/Effects.ts` | `FX_SCALE` |
| `client/render/ground.ts` | 烤图分辨率跟 DPR |
| `client/index.html` | viewport meta、`touch-action`、职业选择换行、触屏操作说明 |
| `scripts/shot.mjs` | `--viewport` / `--touch` |
| `tests/protocol.test.ts` | `moveDir` 校验 |
| `tests/sim.move.test.ts` `tests/sim.player.test.ts` `tests/sim.respawn.test.ts` `tests/reconciler.test.ts` | 测试助手补 `moveDir: null` |
| `README.md` | 操作表补触屏一列；「架构一句话」补按住型输入的推翻 |

---

## Task 1: `moveDir` 进模拟层

**Files:**
- Modify: `shared/types.ts`（`Command` 联合、`PlayerState`）
- Modify: `shared/sim.ts`（新增 4 个函数、改 `applyCommand` / `advance` / `stepPlayer`）
- Modify: `server/room.ts:52` 附近、`client/scenes/GameScene.ts:407` 附近（构造点补字段）
- Modify: `tests/sim.move.test.ts:19`、`tests/sim.player.test.ts:17`、`tests/sim.respawn.test.ts:26`、`tests/reconciler.test.ts:19`（助手补字段）
- Test: `tests/sim.movedir.test.ts`

**Interfaces:**
- Consumes: `blocked` / `clampToWalkable` / `MapDef`（`shared/map.ts` 已有）、`PLAYER_R` / `SIM_DT` / `SLOW_FACTOR`（`shared/constants.ts` 已有）
- Produces:
  - `Command` 新增成员 `{ type: 'moveDir'; dir: number }`
  - `PlayerState.moveDir: number | null`
  - `export function quantizeDir(dx: number, dy: number): number`
  - `export function dirVector(dir: number): { ux: number; uy: number }`

- [ ] **Step 1: 写失败的测试**

新建 `tests/sim.movedir.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { BAJUN_EAST, blocked } from '../shared/map'
import { dirVector, quantizeDir, stepPlayer, type StepCtx } from '../shared/sim'
import { CLASSES, attackRangeOf } from '../shared/classes'
import { CENTER_X, CENTER_Y, PLAYER_R, SIM_DT, SLOW_FACTOR } from '../shared/constants'
import type { Command, PlayerState } from '../shared/types'

const MAP = BAJUN_EAST

function mkPlayer(over: Partial<PlayerState> = {}): PlayerState {
  const c = CLASSES.jianshi
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi',
    x: CENTER_X, y: CENTER_Y, vx: 0, vy: 0, facing: 0,
    hp: c.maxHp, maxHp: c.maxHp, atk: c.atk, level: 1, exp: 0, wuzhu: 0,
    hasSkill: false, inventory: [],
    moveTarget: null, path: [], moveDir: null, targetId: null, castTarget: null,
    attackCd: 0, skillCd: 0, stun: 0, slow: 0, castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
    ...over,
  }
}

function mkCtx(over: Partial<StepCtx> = {}): StepCtx {
  const c = CLASSES.jianshi
  return {
    dt: SIM_DT, map: MAP, speed: c.speed,
    attackCd: c.attackCd, skillCd: c.skillCd, castTime: 0,
    attackRange: attackRangeOf('jianshi'), targetPos: null,
    ...over,
  }
}

/** 第一个子步喂命令，其余喂 null —— 与真实输入流一致 */
function run(p: PlayerState, ctx: StepCtx, cmd: Command | null, times: number) {
  for (let i = 0; i < times; i++) stepPlayer(p, i === 0 ? cmd : null, ctx)
}

describe('方向量化', () => {
  it('四个正方向映到 0 / 64 / 128 / 192', () => {
    expect(quantizeDir(1, 0)).toBe(0)     // 正右
    expect(quantizeDir(0, 1)).toBe(64)    // 正下（y 轴向下）
    expect(quantizeDir(-1, 0)).toBe(128)  // 正左
    expect(quantizeDir(0, -1)).toBe(192)  // 正上
  })

  it('输出恒在 0..255，负角与回绕都被 & 255 收进来', () => {
    for (let deg = -720; deg <= 720; deg += 7) {
      const a = (deg * Math.PI) / 180
      const d = quantizeDir(Math.cos(a), Math.sin(a))
      expect(Number.isInteger(d)).toBe(true)
      expect(d).toBeGreaterThanOrEqual(0)
      expect(d).toBeLessThanOrEqual(255)
    }
  })

  it('同一个整数两次反量化逐位相同 —— 这是两端不发散的前提', () => {
    for (let d = 0; d < 256; d++) {
      const a = dirVector(d)
      const b = dirVector(d)
      expect(a.ux).toBe(b.ux)
      expect(a.uy).toBe(b.uy)
    }
  })

  it('反量化出的是单位向量', () => {
    for (let d = 0; d < 256; d++) {
      const { ux, uy } = dirVector(d)
      expect(Math.hypot(ux, uy)).toBeCloseTo(1, 12)
    }
  })
})

describe('moveDir 移动', () => {
  it('朝正右按住摇杆，位移等于速度乘时间', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveDir', dir: 0 }, 10)
    expect(p.x - CENTER_X).toBeCloseTo(CLASSES.jianshi.speed * SIM_DT * 10, 6)
    expect(p.y).toBeCloseTo(CENTER_Y, 6)
    expect(p.anim).toBe('run')
  })

  it('松手（stop）就停，moveDir 清空', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveDir', dir: 0 }, 10)
    stepPlayer(p, { type: 'stop' }, mkCtx())
    const x = p.x
    run(p, mkCtx(), null, 20)
    expect(p.moveDir).toBeNull()
    expect(p.x).toBe(x)
  })

  it('减速时一个子步的位移正好减半', () => {
    const fast = mkPlayer()
    const slow = mkPlayer({ slow: 1 })
    const cmd: Command = { type: 'moveDir', dir: 0 }
    stepPlayer(fast, cmd, mkCtx())
    stepPlayer(slow, cmd, mkCtx())
    expect(slow.x - CENTER_X).toBeCloseTo((fast.x - CENTER_X) * SLOW_FACTOR, 6)
  })

  it('昏迷时既不接命令也不移动', () => {
    const p = mkPlayer({ stun: 1 })
    run(p, mkCtx(), { type: 'moveDir', dir: 0 }, 10)
    expect(p.x).toBe(CENTER_X)
  })
})

describe('moveDir 与 path 互斥', () => {
  it('moveDir 顶掉正在走的 moveTo', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveTo', x: CENTER_X + 400, y: CENTER_Y }, 5)
    expect(p.path.length).toBeGreaterThan(0)
    stepPlayer(p, { type: 'moveDir', dir: 192 }, mkCtx())
    expect(p.path).toEqual([])
    expect(p.moveTarget).toBeNull()
    expect(p.moveDir).toBe(192)
  })

  it('moveTo 顶掉正在按的摇杆', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveDir', dir: 0 }, 5)
    stepPlayer(p, { type: 'moveTo', x: CENTER_X, y: CENTER_Y + 300 }, mkCtx())
    expect(p.moveDir).toBeNull()
    expect(p.path.length).toBeGreaterThan(0)
  })

  it('attackTarget 也清摇杆', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveDir', dir: 0 }, 5)
    stepPlayer(p, { type: 'attackTarget', id: 'm1' }, mkCtx())
    expect(p.moveDir).toBeNull()
  })
})

describe('摇杆按住时不自动追击', () => {
  it('目标在射程外也不寻路，位置只由摇杆决定', () => {
    const far = { x: CENTER_X + 600, y: CENTER_Y }
    const p = mkPlayer({ targetId: 'm1' })
    run(p, mkCtx({ targetPos: far }), { type: 'moveDir', dir: 128 }, 30)
    // 摇杆指正左，目标在正右 —— 追击若生效，x 会变大
    expect(p.x).toBeLessThan(CENTER_X)
    expect(p.path).toEqual([])
  })

  it('松手后退回追击逻辑', () => {
    const far = { x: CENTER_X + 600, y: CENTER_Y }
    const p = mkPlayer({ targetId: 'm1' })
    run(p, mkCtx({ targetPos: far }), { type: 'moveDir', dir: 128 }, 10)
    stepPlayer(p, { type: 'stop' }, mkCtx({ targetPos: far }))
    // stop 清了 targetId，所以重新锁一次再看
    stepPlayer(p, { type: 'attackTarget', id: 'm1' }, mkCtx({ targetPos: far }))
    run(p, mkCtx({ targetPos: far }), null, 5)
    expect(p.path.length).toBeGreaterThan(0)
  })

  it('摇杆按住时进了射程仍会自动出手', () => {
    const near = { x: CENTER_X + 40, y: CENTER_Y }
    const p = mkPlayer({ targetId: 'm1' })
    const acts = stepPlayer(p, { type: 'moveDir', dir: 0 }, mkCtx({ targetPos: near }))
    expect(acts).toEqual([{ type: 'attack' }])
  })
})

describe('撞墙', () => {
  it('正对墙推不进去，位置始终可通行', () => {
    // 中心村西北角块：x 1088 附近是障碍内部，从东侧往西推
    const p = mkPlayer({ x: 1200, y: 1100 })
    for (let i = 0; i < 300; i++) {
      stepPlayer(p, i === 0 ? { type: 'moveDir', dir: 128 } : null, mkCtx())
      expect(blocked(MAP, p.x, p.y, 0)).toBe(false)
    }
  })

  it('斜着顶墙会沿墙滑，而不是卡死不动', () => {
    // 外环西侧断墙 x 120..160, y 1000..1400。站在墙东侧，朝西北斜推
    const p = mkPlayer({ x: 200, y: 1200 })
    const y0 = p.y
    run(p, mkCtx(), { type: 'moveDir', dir: 160 }, 60) // 西偏北
    expect(blocked(MAP, p.x, p.y, 0)).toBe(false)
    expect(p.y).toBeLessThan(y0 - 10) // 纵向滑动确实发生了
  })

  it('每一步的位置都不被 settle 瞬移 —— 单步位移不超过一个子步的最大位移', () => {
    const p = mkPlayer({ x: 200, y: 1200 })
    const maxStep = CLASSES.jianshi.speed * SIM_DT + 1e-6
    stepPlayer(p, { type: 'moveDir', dir: 160 }, mkCtx())
    for (let i = 0; i < 200; i++) {
      const x0 = p.x
      const y0 = p.y
      stepPlayer(p, null, mkCtx())
      expect(Math.hypot(p.x - x0, p.y - y0)).toBeLessThanOrEqual(maxStep)
    }
  })

  it('不会走出地图，位置始终留出一个半径', () => {
    const p = mkPlayer({ x: 60, y: 60 })
    run(p, mkCtx(), { type: 'moveDir', dir: 128 }, 300)
    expect(p.x).toBeGreaterThanOrEqual(PLAYER_R)
    run(p, mkCtx(), { type: 'moveDir', dir: 192 }, 300)
    expect(p.y).toBeGreaterThanOrEqual(PLAYER_R)
  })
})

describe('死亡与复活', () => {
  it('死亡时清掉摇杆方向，复活后不会自己往外跑', () => {
    const p = mkPlayer({ moveDir: 0, dead: true, respawn: 0.02 })
    stepPlayer(p, null, mkCtx())
    expect(p.moveDir).toBeNull()
    stepPlayer(p, null, mkCtx())
    expect(p.dead).toBe(false)
    const x = p.x
    run(p, mkCtx(), null, 10)
    expect(p.x).toBe(x)
  })
})
```

- [ ] **Step 2: 跑一遍确认它失败**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npx vitest run tests/sim.movedir.test.ts
```

Expected: FAIL —— `quantizeDir` / `dirVector` 不存在（`No matching export`），以及 `moveDir` 不是 `PlayerState` 的属性（TS 报错）。

- [ ] **Step 3: 改 `shared/types.ts`**

`Command` 联合末尾加一个成员：

```ts
export type Command =
  | { type: 'moveTo'; x: number; y: number }
  | { type: 'attackTarget'; id: string }
  /** 释放技能。需要落点的技能（狂炎涌）带 x/y，其余不带 */
  | { type: 'cast'; x?: number; y?: number }
  | { type: 'stop' }
  /**
   * 摇杆方向。0..255 整数 = 1/256 圈（≈1.4°）。
   * **量化成整数是硬要求**：两端从同一个整数算 cos/sin 才能逐位一致，
   * 传浮点弧度会让预测与和解发散。与 pathfind 的整数网格是同一条纪律。
   * 松手不发这个命令，发 stop。
   */
  | { type: 'moveDir'; dir: number }
```

`PlayerState` 里紧跟在 `path` 之后加：

```ts
  /** 剩余路径点，[0] 是当前要走向的那个。派生状态，不进快照 */
  path: Waypoint[]
  /**
   * 摇杆按住时的方向（0..255 整数），松手为 null。
   * **与 path / moveTarget 互斥**：这个非 null 时那两个必为空，反之亦然。
   * 进 SelfNet（不进 PlayerNet）—— 和解的重放基准需要 ackSeq 那一刻的值，
   * 理由见 spec 第 3.4 节。
   */
  moveDir: number | null
```

- [ ] **Step 4: 改 `shared/sim.ts`**

4a. import 里加 `blocked`：

```ts
import { blocked, clampToWalkable, pathTo, type MapDef } from './map'
```

（`blocked` 只给测试与将来用；本文件实际用的是 `canStand`，见 4c。若 lint 报未使用就不加——以实际实现为准。）

4b. 在 `tickDown` 之后加两个量化函数：

```ts
/**
 * 摇杆向量 → 0..255 整数。`& 255` 同时处理负角与 256 回绕，
 * 所以调用方不用自己规范化角度。
 */
export function quantizeDir(dx: number, dy: number): number {
  return Math.round((Math.atan2(dy, dx) / (Math.PI * 2)) * 256) & 255
}

/**
 * 整数 → 单位向量。同一个 dir 在任何一端都得到同一对 double，
 * 这是「路径不用进协议」那条思路在方向上的复刻。
 */
export function dirVector(dir: number): { ux: number; uy: number } {
  const a = (dir / 256) * Math.PI * 2
  return { ux: Math.cos(a), uy: Math.sin(a) }
}
```

4c. 在 `settle` 之后加落点判定与滑墙：

```ts
/**
 * 摇杆位移的落点判定。
 *
 * **必须与 settle 用同一套判定**，否则贴墙滑行会被 settle 判成
 * 「被击退推进了障碍」而瞬移到最近可通行格心。
 * settle 走的是 clampToWalkable（按 PLAYER_R 膨胀的整数网格），
 * 而 blocked() 是连续判定、更宽松——用 blocked 判落点就会踩这个坑。
 * 「clampToWalkable 原样返回」正好等价于「settle 不会动我」。
 */
function canStand(map: MapDef, x: number, y: number): boolean {
  const c = clampToWalkable(map, x, y)
  return c.x === x && c.y === y
}

/**
 * 摇杆移动一个子步：先试整体位移，再试纯 x，再试纯 y，三者都不行就本步不动。
 * **顺序固定是确定性的前提**——两端必须按同一顺序试。
 *
 * 只有摇杆需要这段：A* 路径永远绕开障碍，所以沿 path 推进从来不必处理撞墙。
 */
function slide(p: PlayerState, budget: number, map: MapDef): void {
  const { ux, uy } = dirVector(p.moveDir as number)
  const dx = ux * budget
  const dy = uy * budget
  if (canStand(map, p.x + dx, p.y + dy)) {
    p.x += dx
    p.y += dy
  } else if (canStand(map, p.x + dx, p.y)) {
    p.x += dx
  } else if (canStand(map, p.x, p.y + dy)) {
    p.y += dy
  }
}
```

4d. `applyCommand` 的四个分支各加一行清 `moveDir`，并加 `moveDir` 分支：

```ts
    case 'moveTo':
      p.targetId = null
      p.moveDir = null
      p.moveTarget = { x: cmd.x, y: cmd.y }
      p.path = pathTo(ctx.map, p.x, p.y, cmd.x, cmd.y)
      return []

    case 'attackTarget':
      p.targetId = cmd.id
      p.moveDir = null
      p.moveTarget = null
      p.path = []
      return []

    case 'stop':
      p.targetId = null
      p.moveDir = null
      p.moveTarget = null
      p.path = []
      return []

    case 'moveDir':
      // targetId 故意**不清**：摇杆按住时仍要「进射程就自动出手」，
      // 只是不由它驱动寻路追击（见 stepPlayer 的追击段）。
      p.moveDir = cmd.dir
      p.moveTarget = null
      p.path = []
      return []
```

`cast` 分支不动——放技能不该打断移动。

4e. `advance` 按 `moveDir` 分流：

```ts
function advance(p: PlayerState, ctx: StepCtx): void {
  const x0 = p.x
  const y0 = p.y
  const budget = ctx.speed * (p.slow > 0 ? SLOW_FACTOR : 1) * ctx.dt

  if (p.moveDir !== null) {
    slide(p, budget, ctx.map)
  } else {
    let left = budget
    while (left > 0 && p.path.length > 0) {
      const wp = p.path[0]
      const dx = wp.x - p.x
      const dy = wp.y - p.y
      const d = Math.hypot(dx, dy)
      if (d <= WAYPOINT_EPS || d <= left) {
        p.x = wp.x
        p.y = wp.y
        p.path.shift()
        left -= d
        continue
      }
      p.x += (dx / d) * left
      p.y += (dy / d) * left
      left = 0
    }
    if (p.path.length === 0) p.moveTarget = null
  }

  settle(p, PLAYER_R, ctx.map)
  if (p.x !== x0 || p.y !== y0) p.facing = Math.atan2(p.y - y0, p.x - x0)
  // vx/vy 对玩家是**派生量**，只进快照给渲染用；玩家不受击退，
  // 所以不需要像怪那样把它当输入。
  p.vx = (p.x - x0) / ctx.dt
  p.vy = (p.y - y0) / ctx.dt
}
```

原来的局部变量名 `budget` 在循环里被自减，这里拆成不变的 `budget` 与可变的 `left`，
因为 `slide` 也要用同一个 `budget`。

4f. `stepPlayer` 三处改动。死亡分支加清空：

```ts
  if (p.dead) {
    p.respawn = tickDown(p.respawn, ctx.dt)
    p.vx = 0
    p.vy = 0
    p.path = []
    p.moveTarget = null
    p.moveDir = null
    p.targetId = null
    p.castTarget = null
```

追击段加 `moveDir === null` 前置条件：

```ts
  // 追击：目标超出射程就朝它走。目标挪出一格才重算路径——
  // 每子步重算等于每秒 60 次 A*，白烧 CPU 而且路径会抖。
  //
  // 摇杆按住时（moveDir !== null）整段跳过：手指正在指方向的时候角色
  // 自己往别处跑，是手机上最劝退的一种失控感。松手后自动恢复。
  if (canAct && p.moveDir === null && p.targetId && ctx.targetPos) {
```

anim 段把摇杆也算成在跑：

```ts
  if (actions.length === 0 && p.castRemain === 0) {
    if (p.path.length > 0 || p.moveDir !== null) p.anim = 'run'
    else if (p.attackCd === 0) p.anim = 'idle'
  }
```

`clonePlayer` 不用改：`moveDir` 是 number，`...p` 展开就够。

- [ ] **Step 5: 六个构造点补 `moveDir: null`**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npm run typecheck
```

按报错逐个补。共 5 处（`tests/sim.movedir.test.ts` 里已经写好了）：

- `server/room.ts` —— `castTarget: null,` 那一行之前加 `moveDir: null,`
- `client/scenes/GameScene.ts` —— 同上
- `tests/sim.move.test.ts:19`、`tests/sim.player.test.ts:17`、`tests/sim.respawn.test.ts:26`、`tests/reconciler.test.ts:19` ——
  把 `moveTarget: null, path: [], targetId: null, castTarget: null,` 改成
  `moveTarget: null, path: [], moveDir: null, targetId: null, castTarget: null,`

- [ ] **Step 6: 跑测试确认通过**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npm run typecheck && npx vitest run tests/sim.movedir.test.ts && npm test
```

Expected: typecheck 通过；`sim.movedir` 全绿；`npm test` 从 313 涨到 335 左右且 0 失败。

- [ ] **Step 7: 提交**

```bash
git add shared/types.ts shared/sim.ts server/room.ts client/scenes/GameScene.ts tests/
git commit -m "$(cat <<'EOF'
feat: 模拟层加 moveDir —— 摇杆推翻了「没有按住型输入」那条设计

方向量化成 0..255 整数而不是传浮点弧度：两端从同一个整数算 cos/sin
才能逐位一致，和 pathfind 的整数网格是同一条纪律。

落点判定用 clampToWalkable 而不是 blocked()。blocked 是连续判定、更宽松，
而 settle 走的是按 PLAYER_R 膨胀的整数网格 —— 用 blocked 判落点会让贴墙
滑行被 settle 判成「被击退推进了障碍」，每一步都瞬移到最近可通行格心。
「clampToWalkable 原样返回」正好等价于「settle 不会动我」。

摇杆按住时追击整段跳过：手指正在指方向的时候角色自己往别处跑，
是手机上最劝退的一种失控感。锁定目标仍然「进射程就自动出手」。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 2: 协议、服务端与和解

**Files:**
- Modify: `shared/protocol.ts`（`SelfNet` 加字段、`parseCommand` 加分支）
- Modify: `server/loop.ts`（`buildSnapshot` 的 `self`）
- Modify: `client/net/Reconciler.ts`（一行）
- Modify: `tests/protocol.test.ts`（补校验用例）
- Modify: `tests/reconciler.test.ts`（`toSelf` 助手补字段）
- Test: `tests/reconciler.movedir.test.ts`

**Interfaces:**
- Consumes: Task 1 的 `Command.moveDir`、`PlayerState.moveDir`
- Produces: `SelfNet.moveDir: number | null`

- [ ] **Step 1: 写失败的测试（协议校验）**

在 `tests/protocol.test.ts` 里追加：

```ts
describe('moveDir 命令校验', () => {
  const wrap = (cmd: unknown) =>
    parseClientMsg(JSON.stringify({ t: 'input', inputs: [{ seq: 0, cmd }] }))

  it('0..255 的整数收下', () => {
    for (const dir of [0, 1, 128, 254, 255]) {
      expect(wrap({ type: 'moveDir', dir })).toEqual({
        t: 'input', inputs: [{ seq: 0, cmd: { type: 'moveDir', dir } }],
      })
    }
  })

  it('非整数 / 越界 / NaN / 字符串一律拒', () => {
    for (const dir of [-1, 256, 1000, 1.5, 0.1, NaN, Infinity, '3', null, undefined, {}]) {
      expect(wrap({ type: 'moveDir', dir })).toBeNull()
    }
  })

  it('缺 dir 字段也拒', () => {
    expect(wrap({ type: 'moveDir' })).toBeNull()
  })
})
```

- [ ] **Step 2: 写失败的测试（和解）**

新建 `tests/reconciler.movedir.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import { Reconciler } from '../client/net/Reconciler'
import { BAJUN_EAST } from '../shared/map'
import { CLASSES, attackRangeOf, castTimeOf } from '../shared/classes'
import { CENTER_X, CENTER_Y, SIM_DT } from '../shared/constants'
import { clonePlayer, stepPlayer, type StepCtx } from '../shared/sim'
import type { Command, Input, PlayerState } from '../shared/types'
import type { PlayerNet, SelfNet } from '../shared/protocol'

const MAP = BAJUN_EAST

function mkPlayer(): PlayerState {
  const c = CLASSES.jianshi
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi',
    x: CENTER_X, y: CENTER_Y, vx: 0, vy: 0, facing: 0,
    hp: c.maxHp, maxHp: c.maxHp, atk: c.atk, level: 1, exp: 0, wuzhu: 0,
    hasSkill: false, inventory: [],
    moveTarget: null, path: [], moveDir: null, targetId: null, castTarget: null,
    attackCd: 0, skillCd: 0, stun: 0, slow: 0, castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
  }
}

const CTX: StepCtx = {
  dt: SIM_DT, map: MAP, speed: CLASSES.jianshi.speed,
  attackCd: CLASSES.jianshi.attackCd, skillCd: CLASSES.jianshi.skillCd,
  castTime: castTimeOf('jianshi'), attackRange: attackRangeOf('jianshi'),
  targetPos: null,
}

function toNet(p: PlayerState): PlayerNet {
  return {
    id: p.id, nickname: p.nickname, cls: p.cls,
    x: p.x, y: p.y, vx: p.vx, vy: p.vy, facing: p.facing,
    hp: p.hp, maxHp: p.maxHp, level: p.level,
    anim: p.anim, stun: p.stun, slow: p.slow, dead: p.dead, respawn: p.respawn,
  }
}

function toSelf(p: PlayerState): SelfNet {
  return {
    exp: p.exp, expNext: 100, wuzhu: p.wuzhu, hasSkill: p.hasSkill,
    attackCd: p.attackCd, skillCd: p.skillCd, castRemain: p.castRemain,
    inventory: p.inventory,
    targetId: p.targetId,
    moveTarget: p.moveTarget ? { ...p.moveTarget } : null,
    moveDir: p.moveDir,
  }
}

/** 权威侧：从同一个起点跑同一批输入 */
function authoritative(from: PlayerState, inputs: Input[]): PlayerState {
  const p = clonePlayer(from)
  for (const inp of inputs) stepPlayer(p, inp.cmd, CTX)
  return p
}

describe('摇杆的预测与和解', () => {
  it('持续按住 200 步，纠偏距离恒为 0', () => {
    const r = new Reconciler()
    r.init(mkPlayer())
    const server = mkPlayer()
    const applied: Input[] = []

    for (let seq = 0; seq < 200; seq++) {
      // 只有第一步带命令，其余为 null —— 摇杆方向不变就不重发
      const cmd: Command | null = seq === 0 ? { type: 'moveDir', dir: 32 } : null
      const input: Input = { seq, cmd }
      r.predict(input, MAP, null)
      applied.push(input)

      stepPlayer(server, cmd, CTX)
      const drift = r.reconcile(toNet(server), toSelf(server), seq, MAP, null)
      expect(drift).toBeCloseTo(0, 9)
    }
    expect(r.local.x).toBeCloseTo(authoritative(mkPlayer(), applied).x, 9)
  })

  it('ack 后前两步 cmd 为 null、第三步才按下摇杆 —— 不发散', () => {
    // 这是 SelfNet 必须带 moveDir 的那条路径：
    // 基准从 prev clone，prev.moveDir 是「现在」而不是 ackSeq 那一刻，
    // 前两个重放子步会拿着当前方向空跑位移，而权威侧那两步根本没动。
    const r = new Reconciler()
    r.init(mkPlayer())
    const server = mkPlayer()

    // seq 0：双方都空跑一步，并且服务器确认到 0
    r.predict({ seq: 0, cmd: null }, MAP, null)
    stepPlayer(server, null, CTX)
    expect(r.reconcile(toNet(server), toSelf(server), 0, MAP, null)).toBeCloseTo(0, 9)

    // seq 1、2 为 null，seq 3 按下摇杆；这三步服务器都还没确认
    r.predict({ seq: 1, cmd: null }, MAP, null)
    r.predict({ seq: 2, cmd: null }, MAP, null)
    r.predict({ seq: 3, cmd: { type: 'moveDir', dir: 0 } }, MAP, null)

    // 服务器这时才推进到 seq 1（此刻权威侧 moveDir 仍为 null）
    stepPlayer(server, null, CTX)
    const drift = r.reconcile(toNet(server), toSelf(server), 1, MAP, null)
    expect(drift).toBeCloseTo(0, 9)
  })

  it('摇杆改方向时也不发散', () => {
    const r = new Reconciler()
    r.init(mkPlayer())
    const server = mkPlayer()

    for (let seq = 0; seq < 120; seq++) {
      // 每 20 步转 45°
      const cmd: Command | null = seq % 20 === 0
        ? { type: 'moveDir', dir: (seq / 20) * 32 }
        : null
      r.predict({ seq, cmd }, MAP, null)
      stepPlayer(server, cmd, CTX)
      expect(r.reconcile(toNet(server), toSelf(server), seq, MAP, null)).toBeCloseTo(0, 9)
    }
  })

  it('客户端跑在服务端前面 20 步仍不发散', () => {
    const r = new Reconciler()
    r.init(mkPlayer())
    const server = mkPlayer()
    const LEAD = 20

    for (let seq = 0; seq < 200; seq++) {
      const cmd: Command | null = seq === 0 ? { type: 'moveDir', dir: 96 } : null
      r.predict({ seq, cmd }, MAP, null)
      pending.push({ seq, cmd })
      if (seq >= LEAD) {
        const inp = pending.shift()!
        stepPlayer(server, inp.cmd, CTX)
        const drift = r.reconcile(toNet(server), toSelf(server), inp.seq, MAP, null)
        expect(drift).toBeCloseTo(0, 9)
      }
    }
  })
})

const pending: Input[] = []
```

> 注：最后一个用例用到的 `pending` 数组声明在文件末尾会因 TDZ 报错。
> 实现时把 `const pending: Input[] = []` 移到该 `it` 回调内部第一行。

- [ ] **Step 3: 跑一遍确认失败**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npx vitest run tests/protocol.test.ts tests/reconciler.movedir.test.ts
```

Expected: FAIL —— `SelfNet` 上没有 `moveDir`（TS 报错）；`moveDir` 命令被 `parseCommand` 拒掉返回 null。

- [ ] **Step 4: 改 `shared/protocol.ts`**

`SelfNet` 里在 `moveTarget` 之后加：

```ts
  targetId: string | null
  moveTarget: Waypoint | null
  /**
   * 摇杆方向的权威值。**必须进协议**——和解的重放基准是从当前状态 clone 的，
   * 里面的 moveDir 是「现在」而不是 ackSeq 那一刻。pending 里前几个子步
   * cmd 为 null 时，重放会拿着当前方向空跑位移，而权威侧那几步根本没动，
   * 纠偏距离就不再是 0。与 targetId / moveTarget 进这里是同一个原因。
   */
  moveDir: number | null
```

`parseCommand` 的 `switch` 里加分支（放在 `stop` 之前）：

```ts
    case 'moveDir': {
      // 只收 0..255 的整数。浮点方向会让两端的 cos/sin 对不上，
      // 越界值会让 dirVector 算出不在单位圆上的向量。
      if (!Number.isInteger(o.dir)) return null
      const dir = o.dir as number
      if (dir < 0 || dir > 255) return null
      return { type: 'moveDir', dir }
    }
```

（`Number.isInteger` 对 `NaN` / `Infinity` / 字符串 / `null` / `undefined` / 对象一律返回 false，
所以不需要额外的 `finiteNum`。）

- [ ] **Step 5: 改 `server/loop.ts`**

`buildSnapshot` 里 `const self: SelfNet = {` 块的末尾加一行：

```ts
    targetId: me.targetId,
    moveTarget: me.moveTarget ? { ...me.moveTarget } : null,
    moveDir: me.moveDir,
```

- [ ] **Step 6: 改 `client/net/Reconciler.ts`**

`reconcile` 里 `base.moveTarget = ...` 之后加一行：

```ts
    base.moveTarget = self.moveTarget ? { ...self.moveTarget } : null
    // 摇杆方向也必须来自权威侧，理由见 shared/protocol.ts 的 SelfNet.moveDir
    base.moveDir = self.moveDir
```

`base.path` 那段 `if/else if/else` 不动——`moveDir` 生效时 `path` 恒为空，两套互不干扰。

- [ ] **Step 7: 改 `tests/reconciler.test.ts` 的 `toSelf` 助手**

```ts
    targetId: p.targetId,
    moveTarget: p.moveTarget ? { ...p.moveTarget } : null,
    moveDir: p.moveDir,
    ...over,
```

- [ ] **Step 8: 跑测试确认通过**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npm run typecheck && npm test
```

Expected: typecheck 通过；全部测试绿。

- [ ] **Step 9: 现有 7 个端到端脚本必须没被打破**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
for s in smoke smoke-skills smoke-progress smoke-loot smoke-save smoke-death smoke-reconnect; do
  echo "=== $s ==="; npx tsx scripts/$s.mjs || break
done
```

Expected: 七个全部退出码 0。

- [ ] **Step 10: 提交**

```bash
git add shared/protocol.ts server/loop.ts client/net/Reconciler.ts tests/
git commit -m "$(cat <<'EOF'
feat: moveDir 进协议 —— SelfNet 带上权威方向，否则和解会发散

发散路径：reconcile 的重放基准是 clonePlayer(prev) 建的，prev.moveDir 是
「现在」的值而不是 ackSeq 那一刻的。若 pending 里前两个子步 cmd 为 null、
第三步才按下摇杆，那前两个重放子步会拿着当前方向空跑位移，而权威侧那两步
根本没在动，纠偏距离不再恒为 0。tests/reconciler.movedir.test.ts 里有这条
路径的回归用例。

解法和 targetId / moveTarget 完全一样：权威值进 SelfNet，reconcile 里赋值。
Reconciler 本身只多了一行。

parseCommand 只收 0..255 的整数。Number.isInteger 已经把 NaN / Infinity /
字符串 / null / 对象全挡了，不用再过 finiteNum。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 3: 布局纯函数 + 视口全出血 + DPR 封顶

**Files:**
- Create: `client/ui/layout.ts`
- Create: `tests/ui.layout.test.ts`
- Modify: `client/main.ts`

**Interfaces:**
- Consumes: 无（`layout.ts` 不引用 Phaser，也不引用 `shared/`）
- Produces:
  - `export interface Viewport { w: number; h: number }`
  - `export function isTouchDevice(): boolean`
  - `export function cameraZoomFor(v: Viewport, touch: boolean): number`
  - `export function uiScaleFor(v: Viewport): number`
  - `export function isNarrow(v: Viewport): boolean`
  - `export function pixelRatio(): number`
  - `export const UI_REF_EDGE = 420`

- [ ] **Step 1: 写失败的测试**

新建 `tests/ui.layout.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import {
  UI_REF_EDGE, cameraZoomFor, isNarrow, uiScaleFor, type Viewport,
} from '../client/ui/layout'

const IPHONE_P: Viewport = { w: 390, h: 844 }
const IPHONE_L: Viewport = { w: 844, h: 390 }
const IPAD_P: Viewport = { w: 820, h: 1180 }
const DESKTOP: Viewport = { w: 1280, h: 720 }

describe('相机缩放', () => {
  it('桌面端恒为 1 —— 现有观感一个像素都不动', () => {
    expect(cameraZoomFor(DESKTOP, false)).toBe(1)
    expect(cameraZoomFor(IPHONE_P, false)).toBe(1)
  })

  it('触屏端按短边定，横竖屏切换时不变 —— 角色不会突然变大变小', () => {
    expect(cameraZoomFor(IPHONE_P, true)).toBeCloseTo(390 / UI_REF_EDGE, 6)
    expect(cameraZoomFor(IPHONE_L, true)).toBeCloseTo(390 / UI_REF_EDGE, 6)
    expect(cameraZoomFor(IPHONE_P, true)).toBe(cameraZoomFor(IPHONE_L, true))
  })

  it('大屏封顶 1.1，小屏兜底 0.7', () => {
    expect(cameraZoomFor(IPAD_P, true)).toBe(1.1)
    expect(cameraZoomFor({ w: 200, h: 400 }, true)).toBe(0.7)
  })
})

describe('UI 缩放', () => {
  it('是独立于相机的第二个比例 —— 按钮按拇指定大小，不按世界定', () => {
    expect(uiScaleFor(IPHONE_P)).toBeCloseTo(390 / UI_REF_EDGE, 6)
  })

  it('钳在 0.85..1.4，保证小屏按钮不至于点不着、大屏不至于占满', () => {
    expect(uiScaleFor({ w: 200, h: 400 })).toBe(0.85)
    expect(uiScaleFor({ w: 2000, h: 2000 })).toBe(1.4)
  })

  it('横竖屏切换时不变', () => {
    expect(uiScaleFor(IPHONE_P)).toBe(uiScaleFor(IPHONE_L))
  })
})

describe('窄屏判定', () => {
  it('手机横竖屏都算窄屏 —— 背包要改成居中浮层', () => {
    expect(isNarrow(IPHONE_P)).toBe(true)
    expect(isNarrow(IPHONE_L)).toBe(true)
  })

  it('平板与桌面不算', () => {
    expect(isNarrow(IPAD_P)).toBe(false)
    expect(isNarrow(DESKTOP)).toBe(false)
  })
})
```

- [ ] **Step 2: 跑一遍确认失败**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npx vitest run tests/ui.layout.test.ts
```

Expected: FAIL —— `Failed to resolve import "../client/ui/layout"`.

- [ ] **Step 3: 写 `client/ui/layout.ts`**

```ts
/**
 * 布局与缩放的算术。**故意不引用 Phaser 也不引用 shared/**——
 * 这样它能被直接单测，不用起一个渲染上下文。
 * 调用方（main.ts / UiScene / TouchControls）负责把结果喂给 Phaser。
 */

export interface Viewport {
  w: number
  h: number
}

/**
 * 参考短边。420 大致是一台"标准"手机竖屏的宽度，
 * 用它做基准是为了让角色在各机型上的物理大小大致恒定。
 */
export const UI_REF_EDGE = 420

const CAMERA_ZOOM_MIN = 0.7
const CAMERA_ZOOM_MAX = 1.1
const UI_SCALE_MIN = 0.85
const UI_SCALE_MAX = 1.4
/** 短边小于这个数就算窄屏：背包不能再右上贴边，会压住普攻按钮 */
const NARROW_EDGE = 500

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v
}

const shortEdge = (v: Viewport): number => Math.min(v.w, v.h)

/**
 * 粗指针即触屏。**不按屏幕宽度判断**：横屏手机的宽度可能超过任何合理阈值，
 * 而桌面浏览器缩小窗口不该切成触屏模式。
 * `?touch=1` 强制开启，给截图脚本与调试用。
 */
export function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false
  if (new URLSearchParams(window.location.search).get('touch') === '1') return true
  return window.matchMedia?.('(pointer: coarse)').matches === true
}

/**
 * 相机缩放。桌面端恒为 1，触屏端按**短边**定。
 *
 * 按短边而不是长边：横竖屏切换时角色不会突然变大变小。
 * 代价是竖屏横向只看到 ±210 世界单位，而游侠射程 330 —— 远程招式打得到
 * 画面外。这是算术上不能两全的取舍，理由与补偿见 spec 第 4.3 节。
 */
export function cameraZoomFor(v: Viewport, touch: boolean): number {
  if (!touch) return 1
  return clamp(shortEdge(v) / UI_REF_EDGE, CAMERA_ZOOM_MIN, CAMERA_ZOOM_MAX)
}

/**
 * UI 缩放。这是**独立于相机 zoom 的第二个比例**：
 * 按钮该按拇指定大小，不该跟着世界一起缩。
 */
export function uiScaleFor(v: Viewport): number {
  return clamp(shortEdge(v) / UI_REF_EDGE, UI_SCALE_MIN, UI_SCALE_MAX)
}

/** 窄屏：背包改成居中浮层而不是右上贴边 */
export function isNarrow(v: Viewport): boolean {
  return shortEdge(v) < NARROW_EDGE
}

/**
 * 渲染像素比，封顶 2。DPR 3 的手机按 3 渲染等于 2.25 倍像素量，
 * 中端 GPU 上白烧，肉眼几乎看不出差别。
 */
export function pixelRatio(): number {
  if (typeof window === 'undefined') return 1
  return Math.min(window.devicePixelRatio || 1, 2)
}
```

- [ ] **Step 4: 跑测试确认通过**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npx vitest run tests/ui.layout.test.ts
```

Expected: PASS，13 个用例。

- [ ] **Step 5: 改 `client/main.ts` —— 全出血 + DPR 封顶**

`start()` 整个替换成：

```ts
function start(nickname: string, cls: ClassId): void {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    // 画布尺寸 = CSS 视口尺寸，全出血无黑边。
    // 原先是固定 VIEW_W×VIEW_H + FIT，竖屏手机上会被缩成中间一条窄带。
    width: window.innerWidth || VIEW_W,
    height: window.innerHeight || VIEW_H,
    backgroundColor: '#232838',
    scale: { mode: Phaser.Scale.RESIZE, autoCenter: Phaser.Scale.NO_CENTER },
    // DPR 封顶 2：DPR 3 的手机按 3 渲染等于 2.25 倍像素量，白烧
    render: { pixelArt: false },
    resolution: pixelRatio(),
    scene: [],
  } as Phaser.Types.Core.GameConfig)
  game.scene.add('game', GameScene, true, { nickname, cls })
  // 诊断用把手，scripts/browser-check.mjs 会读它
  ;(window as unknown as { __game: Phaser.Game }).__game = game
}
```

import 里加 `import { pixelRatio } from './ui/layout'`。

> `resolution` 在 Phaser 3.60+ 的类型定义里不在 `GameConfig` 上，所以整个
> config 对象用 `as Phaser.Types.Core.GameConfig` 断言。若 typecheck 仍报
> 未知属性，改为在 `new Phaser.Game()` 之后用
> `game.scale.setGameSize(...)` + `game.canvas.style` 手工控制，
> 并把 `resolution` 那行删掉——DPR 封顶改在 Task 9 用 `Scale.setZoom` 实现。

- [ ] **Step 6: 手工验一次全出血**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npx tsx scripts/shot.mjs --out /tmp/m-t3.png
```

Expected: 退出码 0，且 `/tmp/m-t3.png` **没有左右黑边**（改动前有，因为
1280×720 的 game 被 FIT 缩进了略小的窗口）。

- [ ] **Step 7: 提交**

```bash
git add client/ui/layout.ts client/main.ts tests/ui.layout.test.ts
git commit -m "$(cat <<'EOF'
feat: 画布改成全出血，布局算术抽成可单测的纯函数

Scale.FIT + 固定 1280×720 → Scale.RESIZE。竖屏手机上原先会被缩成中间
一条窄带，上下大片黑边。

layout.ts 故意不引用 Phaser 也不引用 shared/，所以缩放公式能直接单测，
不用起渲染上下文。两个比例是**独立的**：相机 zoom 管世界，uiScale 管按钮
——按钮该按拇指定大小，不该跟着世界一起缩。

相机 zoom 按短边定而不是长边：横竖屏切换时角色不会突然变大变小。
代价是竖屏横向只看到 ±210 世界单位而游侠射程 330，这是算术上不能两全的
取舍（世界高宽比 = (cssH/Y_SCALE)/cssW = 3.6），补偿在后续 task 里做。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 4: UiScene —— UI 从 GameScene 迁出

**Files:**
- Create: `client/scenes/UiScene.ts`
- Modify: `client/scenes/GameScene.ts`（删 `hud` / `bag` / `notices` 的持有与绘制，改成发事件）
- Modify: `client/main.ts`（注册 `UiScene`）

**Interfaces:**
- Consumes: `Hud` / `HudView`（`client/ui/Hud.ts`）、`InventoryPanel`（`client/ui/Inventory.ts`）、`cameraZoomFor` / `isTouchDevice`（Task 3）
- Produces:
  - `export class UiScene extends Phaser.Scene`，key `'ui'`
  - GameScene → UiScene 的事件：`'hud'`(HudView)、`'bag-data'`({slots, wuzhu})、`'bag-toggle'`()、`'notice'`(string)
  - UiScene → GameScene 的事件：暂无（Task 6 才加）

- [ ] **Step 1: 记录改动前的桌面基线截图**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npx tsx scripts/shot.mjs --out /tmp/base-ui.png
npx tsx scripts/shot.mjs --notices 3 --freeze 100 --out /tmp/base-notice.png
```

这两张是本 Task 的验收基准：迁 Scene 之后 HUD 与提示的位置必须一模一样。

- [ ] **Step 2: 写 `client/scenes/UiScene.ts`**

```ts
import Phaser from 'phaser'
import type { InventorySlot } from '../../shared/types'
import type { ClassId } from '../../shared/types'
import { Hud, type HudView } from '../ui/Hud'
import { InventoryPanel } from '../ui/Inventory'

export interface UiSceneData {
  cls: ClassId
  nickname: string
}

/** 系统提示：第一条的屏幕 y、行距、活多久、末尾淡出多久、最多同时几条 */
const NOTICE_Y = 90
const NOTICE_STEP = 26
const NOTICE_MS = 2600
const NOTICE_FADE_MS = 400
const NOTICE_MAX = 4

/**
 * 独立的 UI Scene。存在的唯一理由是**相机 zoom**。
 *
 * Phaser 的相机 zoom 会连 setScrollFactor(0) 的对象一起变换——scrollFactor
 * 只管滚动偏移，不管缩放。实测 `shot.mjs --zoom 0.6` 下 HUD 缩到 60% 且
 * 从左上角位移到了画面中间。触屏端主相机 zoom ≠ 1，HUD 与按钮就会跟着变形，
 * 而按钮变形是功能问题（命中框会缩到 44px 以下）。
 *
 * 每个 Scene 有独立相机，在这里创建的对象只被这里的相机看见，
 * 所以**零 ignore() 记账**。给主相机补一个 UI 相机做不到这点：
 * 反向的 uiCam.ignore(worldObjects) 没有统一登记处，世界对象由 6 个
 * render 模块动态创建。
 */
export class UiScene extends Phaser.Scene {
  private hud!: Hud
  private bag!: InventoryPanel
  private notices: Phaser.GameObjects.Text[] = []

  constructor() {
    super({ key: 'ui' })
  }

  create(data: UiSceneData): void {
    // UI 永远按 1:1 画。主相机怎么缩放与这里无关。
    this.cameras.main.setZoom(1)
    this.cameras.main.setBackgroundColor('rgba(0,0,0,0)')

    this.hud = new Hud(this, data.cls, data.nickname)
    this.bag = new InventoryPanel(this)

    const game = this.scene.get('game')
    game.events.on('hud', (v: HudView) => this.hud.update(v))
    game.events.on('bag-toggle', () => this.bag.toggle())
    game.events.on(
      'bag-data',
      (d: { slots: InventorySlot[]; wuzhu: number }) => this.bag.update(d.slots, d.wuzhu),
    )
    game.events.on('notice', (text: string) => this.notice(text))
  }

  get bagOpen(): boolean {
    return this.bag.isOpen
  }

  /** 屏幕中上方的一行提示，多条往下叠。同时最多 NOTICE_MAX 条，超了顶掉最老的 */
  private notice(text: string): void {
    if (this.notices.length >= NOTICE_MAX) {
      const oldest = this.notices.shift()
      oldest?.destroy()
    }
    const t = this.add
      .text(this.scale.width / 2, NOTICE_Y, text, { fontSize: '18px', color: '#ffd479' })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(120)
    this.notices.push(t)
    this.relayoutNotices()
    this.tweens.add({
      targets: t,
      alpha: 0,
      delay: NOTICE_MS - NOTICE_FADE_MS,
      duration: NOTICE_FADE_MS,
      onComplete: () => {
        this.notices = this.notices.filter((n) => n !== t)
        t.destroy()
        this.relayoutNotices()
      },
    })
  }

  private relayoutNotices(): void {
    this.notices.forEach((n, i) => {
      n.setX(this.scale.width / 2)
      n.setY(NOTICE_Y + i * NOTICE_STEP)
    })
  }
}
```

> 迁移时必须**逐字照搬** `GameScene` 里 `notice()` 与 `notices` 相关的现有实现，
> 而不是照抄上面这段。上面这段是结构示意；`NOTICE_*` 五个常量的值
> 已经从 `GameScene.ts:145-149` 抄过来了，但淡出与顶掉的具体写法要以
> 现有代码为准，否则 `/tmp/base-notice.png` 的对比会失败。

- [ ] **Step 3: 改 `client/main.ts` 注册 UiScene**

```ts
  game.scene.add('game', GameScene, true, { nickname, cls })
  // UI 在 GameScene 之后注册，所以渲染在它上层。
  // 独立 Scene 的唯一理由是相机 zoom，见 UiScene 的类注释。
  game.scene.add('ui', UiScene, true, { nickname, cls })
```

- [ ] **Step 4: 改 `client/scenes/GameScene.ts`**

4a. 删掉 `private hud!: Hud`、`private bag!: InventoryPanel`、`private notices: ...`
以及 `NOTICE_*` 五个常量与 `Hud` / `InventoryPanel` 的 import。

4b. `create()` 里删掉 `this.hud = new Hud(...)` 与 `this.bag = new InventoryPanel(this)`。

4c. `notice()` 改成一行转发：

```ts
  /** 系统提示由 UiScene 画（它的相机 zoom 恒为 1），这里只发事件 */
  private notice(text: string): void {
    this.events.emit('notice', text)
  }
```

4d. 原来 `this.hud.update({...})` 那处改成 `this.events.emit('hud', {...})`，
括号里的对象字面量一字不动。

4e. 原来 `this.bag.update(this.lastSelf.inventory, this.lastSelf.wuzhu)` 改成：

```ts
      this.events.emit('bag-data', {
        slots: this.lastSelf.inventory,
        wuzhu: this.lastSelf.wuzhu,
      })
```

4f. 原来 `this.bag.toggle()` 改成 `this.events.emit('bag-toggle')`。

4g. 若代码里有读 `this.bag.isOpen` 的地方，改成读 UiScene：

```ts
  private get bagOpen(): boolean {
    return (this.scene.get('ui') as UiScene).bagOpen
  }
```

- [ ] **Step 5: 跑 typecheck 与测试**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npm run typecheck && npm test
```

Expected: 都通过。

- [ ] **Step 6: 逐像素对比桌面基线**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npx tsx scripts/shot.mjs --out /tmp/after-ui.png
npx tsx scripts/shot.mjs --notices 3 --freeze 100 --out /tmp/after-notice.png
node -e '
const {readFileSync}=require("fs");
for (const [a,b] of [["/tmp/base-ui.png","/tmp/after-ui.png"],["/tmp/base-notice.png","/tmp/after-notice.png"]]) {
  const x=readFileSync(a), y=readFileSync(b);
  console.log(a, x.equals(y) ? "逐字节相同" : `不同（${x.length} vs ${y.length}）`);
}'
```

Expected: 两组都「逐字节相同」。若不同，用 Read 工具打开两张图目视比对
HUD 与提示的位置；位置一致而仅有抗锯齿差异也算通过，但要在提交信息里说明。

- [ ] **Step 7: 提交**

```bash
git add client/scenes/UiScene.ts client/scenes/GameScene.ts client/main.ts
git commit -m "$(cat <<'EOF'
refactor: UI 迁进独立 Scene —— 相机 zoom 会连 setScrollFactor(0) 一起缩

实测逼出来的：shot.mjs --zoom 0.6 截出来的图里 HUD 缩到 60% 并且从左上角
位移到了画面中间。scrollFactor 只管滚动偏移，不管缩放。触屏端主相机 zoom
≠ 1，HUD 与触屏按钮就会跟着变形，而按钮变形是功能问题——命中框会缩到
44px 以下就点不着了。

选独立 Scene 而不是给主相机补一个 UI 相机：后者需要 uiCam.ignore(世界对象)，
而世界对象由 6 个 render 模块动态创建，没有统一登记处，UI 相机会把整个
世界再画一遍。独立 Scene 自带相机，零 ignore() 记账。

顺带把 GameScene 里的 HUD / 背包 / 系统提示搬走，两个 Scene 只通过事件
通信，不互相持引用。

桌面端截图与迁移前逐字节相同。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 5: Hud / Inventory 响应式重排

**Files:**
- Modify: `client/ui/Hud.ts`
- Modify: `client/ui/Inventory.ts`
- Modify: `client/scenes/UiScene.ts`（订阅 resize）

**Interfaces:**
- Consumes: `uiScaleFor` / `isNarrow` / `Viewport`（Task 3）
- Produces: `Hud.layout(): void`、`InventoryPanel.layout(): void`

- [ ] **Step 1: 给 `Hud` 加 `layout()`**

现在的硬编码常量 `const BAR_W = 200` 与 `const X = 14` 改成从 `uiScale` 派生。
新增字段与方法：

```ts
const BAR_W_BASE = 200
const X_BASE = 14

export class Hud {
  // ...现有字段
  private ui = 1
  private barW = BAR_W_BASE
  private x = X_BASE

  constructor(scene: Phaser.Scene, cls: ClassId, nickname: string) {
    // ...现有构造，文本对象仍在这里创建
    this.scene = scene
    this.layout()
  }

  /**
   * 按视口重排。由 UiScene 在 scale resize 时调用——
   * 手机转屏、软键盘弹出都会触发。
   */
  layout(): void {
    const v = { w: this.scene.scale.width, h: this.scene.scale.height }
    this.ui = uiScaleFor(v)
    this.barW = Math.round(BAR_W_BASE * this.ui)
    this.x = Math.round(X_BASE * this.ui)

    const px = (n: number) => `${Math.round(n * this.ui)}px`
    this.title.setPosition(this.x, Math.round(12 * this.ui)).setFontSize(px(14))
    this.hpText.setPosition(this.x + this.barW + 10 * this.ui, Math.round(32 * this.ui))
      .setFontSize(px(12))
    this.expText.setPosition(this.x + this.barW + 10 * this.ui, Math.round(50 * this.ui))
      .setFontSize(px(12))
    this.wuzhuText.setPosition(this.x, Math.round(68 * this.ui)).setFontSize(px(12))
    this.attackKey.setPosition(this.x, Math.round(96 * this.ui)).setFontSize(px(13))
    this.skillKey.setPosition(this.x, Math.round(118 * this.ui)).setFontSize(px(13))
  }
}
```

`update()` 里所有 `X` 换成 `this.x`、`BAR_W` 换成 `this.barW`，
所有硬编码的 y（32 / 50 / 142）与高（12 / 6 / 8）乘 `this.ui` 后取整。

**桌面端 `uiScale` 恒为 1.4？不对——** 桌面短边 720，`720/420 = 1.71` → 钳到 1.4。
那样桌面 HUD 会变大 40%，破坏「桌面端零变化」这条约束。所以 `Hud.layout()` 里
要用**触屏才缩放**的比例：

```ts
    this.ui = isTouchDevice() ? uiScaleFor(v) : 1
```

同一条规则用在 `InventoryPanel` 与 `TouchControls`。
把它收进 `layout.ts` 里一个函数，避免三处各写一遍：

```ts
/** UI 实际使用的比例。桌面端恒为 1，保证现有观感零变化 */
export function effectiveUiScale(v: Viewport, touch: boolean): number {
  return touch ? uiScaleFor(v) : 1
}
```

并在 `tests/ui.layout.test.ts` 里补两个用例：

```ts
describe('实际生效的 UI 比例', () => {
  it('桌面端恒为 1 —— 现有观感零变化', () => {
    expect(effectiveUiScale(DESKTOP, false)).toBe(1)
    expect(effectiveUiScale(IPHONE_P, false)).toBe(1)
  })
  it('触屏端才按短边缩放', () => {
    expect(effectiveUiScale(IPHONE_P, true)).toBeCloseTo(390 / UI_REF_EDGE, 6)
  })
})
```

- [ ] **Step 2: 给 `InventoryPanel` 加 `layout()`**

现在位置是 `const x = scene.scale.width - w - 16`，在 390 宽的屏上会压住普攻按钮。

```ts
  /**
   * 按视口重排。窄屏改成**居中浮层**——右上贴边会压住普攻按钮。
   */
  layout(): void {
    const v = { w: this.scene.scale.width, h: this.scene.scale.height }
    const ui = effectiveUiScale(v, isTouchDevice())
    const w = Math.round((SLOT_W + PAD * 2) * ui)
    const h = Math.round((SLOT_H * INVENTORY_SLOTS + PAD * 2 + 28) * ui)
    const x = isNarrow(v) ? Math.round((v.w - w) / 2) : v.w - w - 16
    const y = isNarrow(v) ? Math.round((v.h - h) / 2) : 16

    this.bg.setPosition(x, y).setSize(w, h)
    this.title.setPosition(x + PAD * ui, y + PAD * ui)
      .setFontSize(`${Math.round(13 * ui)}px`)
    this.rows.forEach((r, i) => {
      r.setPosition(x + PAD * ui, y + (PAD + 28 + i * SLOT_H) * ui)
        .setFontSize(`${Math.round(12 * ui)}px`)
    })
  }
```

构造函数末尾调 `this.layout()`；构造时的坐标随便填（`0, 0`），由 `layout()` 定位。

- [ ] **Step 3: UiScene 订阅 resize**

`create()` 末尾加：

```ts
    // 手机转屏、软键盘弹出都会触发 resize，两块 UI 都要重排
    this.scale.on('resize', () => {
      this.hud.layout()
      this.bag.layout()
      this.relayoutNotices()
    })
```

- [ ] **Step 4: 跑 typecheck、测试、桌面截图对比**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npm run typecheck && npm test
npx tsx scripts/shot.mjs --out /tmp/after-t5.png
node -e '
const {readFileSync}=require("fs");
const a=readFileSync("/tmp/base-ui.png"), b=readFileSync("/tmp/after-t5.png");
console.log(a.equals(b) ? "逐字节相同" : "不同");'
```

Expected: 测试全绿；截图与 Task 4 的基线逐字节相同（桌面 `ui` 恒为 1）。

- [ ] **Step 5: 提交**

```bash
git add client/ui/Hud.ts client/ui/Inventory.ts client/ui/layout.ts client/scenes/UiScene.ts tests/ui.layout.test.ts
git commit -m "$(cat <<'EOF'
feat: HUD 与背包按视口重排，桌面端比例恒为 1

Hud 的 X=14 / BAR_W=200 和 Inventory 的 scale.width - w - 16 都是硬编码的，
在 390 宽的屏上背包会直接压住普攻按钮。两者各加一个 layout()，由 UiScene
在 scale resize 时调用——手机转屏和软键盘弹出都会触发。

effectiveUiScale 在桌面端恒返回 1。桌面短边 720 算出来是 1.71（钳到 1.4），
直接用会把桌面 HUD 放大 40%，破坏「桌面端观感零变化」这条约束。

桌面截图与改动前逐字节相同。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 6: 触屏输入与摇杆按钮

**Files:**
- Create: `client/input/Touch.ts`
- Create: `client/input/Actions.ts`
- Create: `client/ui/TouchControls.ts`
- Modify: `client/ui/layout.ts`（按钮矩形的纯函数）
- Modify: `tests/ui.layout.test.ts`（按钮不重叠、命中框 ≥ 44）
- Modify: `client/scenes/UiScene.ts`（持有 TouchControls、转发事件）
- Modify: `client/scenes/GameScene.ts`（接 Actions，替换 keys.consumePress）

**Interfaces:**
- Consumes: `Keys` / `KEY`（`client/input/Keys.ts`）、`effectiveUiScale` / `isTouchDevice`（Task 3/5）、`quantizeDir`（Task 1）
- Produces:
  - `export type ActionName = 'skill' | 'stop' | 'medicine' | 'pickup' | 'bag' | 'chat'`
  - `export interface ButtonRect { id: string; cx: number; cy: number; r: number }`
  - `export function buttonLayout(v: Viewport, ui: number): ButtonRect[]`
  - `export class Touch`：`attach(scene)` / `detach(scene)` / `consumePress(a: ActionName): boolean` / `readonly moveDir: number | null` / `readonly aimVec: {dx,dy} | null`
  - `export class Actions`：`consume(a: ActionName): boolean` / `get moveDir(): number | null`
  - `export class TouchControls`：`layout()` / `update(view)` / `readonly visible: boolean`

- [ ] **Step 1: 写失败的测试（按钮布局）**

在 `tests/ui.layout.test.ts` 追加：

```ts
import { buttonLayout } from '../client/ui/layout'

describe('按钮布局', () => {
  const cases: Array<[string, Viewport]> = [
    ['iPhone 竖屏', IPHONE_P],
    ['iPhone 横屏', IPHONE_L],
    ['iPad 竖屏', IPAD_P],
  ]

  for (const [name, v] of cases) {
    it(`${name}：每个按钮的命中直径都 ≥ 44 CSS px`, () => {
      for (const b of buttonLayout(v, effectiveUiScale(v, true))) {
        expect(b.r * 2).toBeGreaterThanOrEqual(44)
      }
    })

    it(`${name}：按钮两两不重叠`, () => {
      const bs = buttonLayout(v, effectiveUiScale(v, true))
      for (let i = 0; i < bs.length; i++) {
        for (let j = i + 1; j < bs.length; j++) {
          const d = Math.hypot(bs[i].cx - bs[j].cx, bs[i].cy - bs[j].cy)
          expect(d).toBeGreaterThanOrEqual(bs[i].r + bs[j].r)
        }
      }
    })

    it(`${name}：按钮全部落在视口内`, () => {
      for (const b of buttonLayout(v, effectiveUiScale(v, true))) {
        expect(b.cx - b.r).toBeGreaterThanOrEqual(0)
        expect(b.cy - b.r).toBeGreaterThanOrEqual(0)
        expect(b.cx + b.r).toBeLessThanOrEqual(v.w)
        expect(b.cy + b.r).toBeLessThanOrEqual(v.h)
      }
    })
  }

  it('手机上不出「停手」按钮 —— 摇杆松手即停', () => {
    const ids = buttonLayout(IPHONE_P, 1).map((b) => b.id)
    expect(ids).not.toContain('stop')
  })

  it('六个控件齐全：普攻、技能、药、拾取、背包、聊天', () => {
    const ids = buttonLayout(IPHONE_P, 1).map((b) => b.id).sort()
    expect(ids).toEqual(['attack', 'bag', 'chat', 'medicine', 'pickup', 'skill'])
  })
})
```

- [ ] **Step 2: 跑一遍确认失败**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npx vitest run tests/ui.layout.test.ts
```

Expected: FAIL —— `buttonLayout` 不存在。

- [ ] **Step 3: 在 `client/ui/layout.ts` 加 `buttonLayout`**

```ts
export interface ButtonRect {
  id: 'attack' | 'skill' | 'medicine' | 'pickup' | 'bag' | 'chat'
  /** 圆心与半径，单位 CSS px。圆形按钮的命中测试就是圆心距 */
  cx: number
  cy: number
  r: number
}

/** 命中框最小直径。Apple HIG 的 44pt */
const MIN_HIT_D = 44
/** 距屏幕边缘的留白，避开刘海与底部横条 */
const EDGE = 16

/**
 * 触屏按钮的位置。**横竖屏同构**：都是右下一簇主按钮 + 右上两个小图标，
 * 摇杆不在这里（它是左半屏浮动的，按下即原点）。
 *
 * 不出「停手」按钮：摇杆松手即停，那个按钮是多余的。
 */
export function buttonLayout(v: Viewport, ui: number): ButtonRect[] {
  const big = Math.max(MIN_HIT_D, Math.round(74 * ui)) / 2
  const mid = Math.max(MIN_HIT_D, Math.round(54 * ui)) / 2
  const small = Math.max(MIN_HIT_D, Math.round(44 * ui)) / 2
  const gap = Math.round(10 * ui)

  // 普攻在最右下（拇指自然落点），技能在它左上，药在技能正上
  const ax = v.w - EDGE - big
  const ay = v.h - EDGE - big
  const sx = ax - big - gap - mid
  const sy = ay - gap - mid
  const mx = sx
  const my = sy - mid - gap - mid

  return [
    { id: 'attack', cx: ax, cy: ay, r: big },
    { id: 'skill', cx: sx, cy: sy, r: mid },
    { id: 'medicine', cx: mx, cy: my, r: mid },
    // 拾取贴在普攻左侧，上下文出现
    { id: 'pickup', cx: ax - big - gap - mid, cy: ay, r: mid },
    // 右上两个小图标
    { id: 'bag', cx: v.w - EDGE - small, cy: EDGE + small, r: small },
    { id: 'chat', cx: v.w - EDGE - small * 3 - gap, cy: EDGE + small, r: small },
  ]
}
```

跑测试，按失败项调 `74 / 54 / 44 / 10 / 16` 这几个数直到三个视口全过。

- [ ] **Step 4: 写 `client/input/Touch.ts`**

```ts
import type Phaser from 'phaser'
import { quantizeDir } from '../../shared/sim'
import { buttonLayout, effectiveUiScale, type ButtonRect } from '../ui/layout'

export type ActionName = 'skill' | 'stop' | 'medicine' | 'pickup' | 'bag' | 'chat'

/** 摇杆死区与满偏，单位 CSS px */
const DEAD_ZONE = 12
const FULL_THROW = 48
/** 技能按钮向上拖出这么远再松手 = 取消 */
const CANCEL_DRAG = 60

interface Stick {
  pointerId: number
  ox: number
  oy: number
  dir: number | null
}

interface Aim {
  pointerId: number
  ox: number
  oy: number
  dx: number
  dy: number
  cancelled: boolean
}

/**
 * 触点 → 意图。**只做翻译，不做语义判断**——沿用 Mouse.ts 那条边界，
 * 「点到怪算攻击、点到地算移动」是 GameScene 的事。
 *
 * 触点在**按下的那一刻**判定一次角色并锁定，中途不改判：
 * 不锁的话手指从摇杆区拖到按钮上会跨角色跳变。
 */
export class Touch {
  private stick: Stick | null = null
  private aim: Aim | null = null
  private pressed = new Set<ActionName>()
  private buttons: ButtonRect[] = []
  private taps: Array<{ x: number; y: number }> = []
  /** 由 GameScene 每帧写入：当前技能是否需要瞄准 */
  needsAim = false
  /** 拾取按钮是否可见。不可见时它不参与命中测试 */
  pickupAvailable = false

  private hit(x: number, y: number): ButtonRect | null {
    for (const b of this.buttons) {
      if (b.id === 'pickup' && !this.pickupAvailable) continue
      if (Math.hypot(x - b.cx, y - b.cy) <= b.r) return b
    }
    return null
  }

  private onDown = (p: Phaser.Input.Pointer): void => {
    const b = this.hit(p.x, p.y)
    if (b) {
      if (b.id === 'skill' && this.needsAim) {
        this.aim = { pointerId: p.id, ox: p.x, oy: p.y, dx: 0, dy: 0, cancelled: false }
        return
      }
      if (b.id === 'attack') {
        // 普攻不是 ActionName —— 它由 GameScene 自动索敌处理，
        // 这里用 'stop' 之外的通道：记一次 tap 到 (NaN) 会歧义，
        // 所以普攻单独一个标记。
        this.attackPressed = true
        return
      }
      this.pressed.add(b.id as ActionName)
      return
    }

    // 左半屏空白 = 摇杆；右半屏空白 = 战场轻点
    if (p.x < this.viewW / 2) {
      this.stick = { pointerId: p.id, ox: p.x, oy: p.y, dir: null }
    } else {
      this.taps.push({ x: p.x, y: p.y })
    }
  }

  private onMove = (p: Phaser.Input.Pointer): void => {
    if (this.stick && this.stick.pointerId === p.id) {
      const dx = p.x - this.stick.ox
      const dy = p.y - this.stick.oy
      const d = Math.hypot(dx, dy)
      this.stick.dir = d < DEAD_ZONE ? null : quantizeDir(dx, dy)
      return
    }
    if (this.aim && this.aim.pointerId === p.id) {
      this.aim.dx = p.x - this.aim.ox
      this.aim.dy = p.y - this.aim.oy
      // 向上拖出 CANCEL_DRAG 以上算取消
      this.aim.cancelled = this.aim.dy < -CANCEL_DRAG
    }
  }

  private onUp = (p: Phaser.Input.Pointer): void => {
    if (this.stick && this.stick.pointerId === p.id) {
      this.stick = null
      this.stickReleased = true
      return
    }
    if (this.aim && this.aim.pointerId === p.id) {
      if (!this.aim.cancelled) {
        this.aimReleased = { dx: this.aim.dx, dy: this.aim.dy }
      }
      this.aim = null
    }
  }

  private viewW = 0
  private attackPressed = false
  private stickReleased = false
  private aimReleased: { dx: number; dy: number } | null = null

  attach(scene: Phaser.Scene): void {
    this.viewW = scene.scale.width
    this.layout(scene)
    scene.input.addPointer(3) // 允许多指：摇杆 + 按钮同时按
    scene.input.on('pointerdown', this.onDown)
    scene.input.on('pointermove', this.onMove)
    scene.input.on('pointerup', this.onUp)
    scene.input.on('pointerupoutside', this.onUp)
  }

  detach(scene: Phaser.Scene): void {
    scene.input.off('pointerdown', this.onDown)
    scene.input.off('pointermove', this.onMove)
    scene.input.off('pointerup', this.onUp)
    scene.input.off('pointerupoutside', this.onUp)
  }

  /** 视口变了要重算按钮位置，由 UiScene 的 resize 回调驱动 */
  layout(scene: Phaser.Scene): void {
    const v = { w: scene.scale.width, h: scene.scale.height }
    this.viewW = v.w
    this.buttons = buttonLayout(v, effectiveUiScale(v, true))
  }

  get moveDir(): number | null {
    return this.stick?.dir ?? null
  }

  /** 摇杆当前的偏移比例，给控件画摇杆帽用 */
  get stickOffset(): { ox: number; oy: number; dx: number; dy: number } | null {
    if (!this.stick) return null
    const { ox, oy, dir } = this.stick
    if (dir === null) return { ox, oy, dx: 0, dy: 0 }
    const a = (dir / 256) * Math.PI * 2
    return { ox, oy, dx: Math.cos(a) * FULL_THROW, dy: Math.sin(a) * FULL_THROW }
  }

  /** 瞄准中的偏移，归一化到 0..1。GameScene 据此换算落点 */
  get aimNorm(): { nx: number; ny: number; cancelled: boolean } | null {
    if (!this.aim) return null
    const d = Math.hypot(this.aim.dx, this.aim.dy)
    const k = d < 1 ? 0 : Math.min(1, d / (FULL_THROW * 1.5)) / d
    return { nx: this.aim.dx * k, ny: this.aim.dy * k, cancelled: this.aim.cancelled }
  }

  consumePress(a: ActionName): boolean {
    if (!this.pressed.has(a)) return false
    this.pressed.delete(a)
    return true
  }

  consumeAttack(): boolean {
    const v = this.attackPressed
    this.attackPressed = false
    return v
  }

  consumeStickRelease(): boolean {
    const v = this.stickReleased
    this.stickReleased = false
    return v
  }

  consumeAimRelease(): { dx: number; dy: number } | null {
    const v = this.aimReleased
    this.aimReleased = null
    return v
  }

  consumeTaps(): Array<{ x: number; y: number }> {
    const out = this.taps
    this.taps = []
    return out
  }
}
```

> 上面这段里 `attackPressed` / `stickReleased` / `aimReleased` / `viewW`
> 四个字段声明位置在使用点之后。TS 类字段声明顺序不影响运行，
> 但为了可读性实现时把它们提到类的开头，和 `stick` / `aim` 放一起。

- [ ] **Step 5: 写 `client/input/Actions.ts`**

```ts
import type { ActionName, Touch } from './Touch'
import { KEY, type Keys } from './Keys'

const KEY_OF: Record<ActionName, string> = {
  skill: KEY.skill,
  stop: KEY.stop,
  medicine: KEY.useMedicine,
  pickup: KEY.pickup,
  bag: KEY.bag,
  chat: KEY.chat,
}

/**
 * 把键盘边沿与触屏按钮边沿合流成一个源。
 *
 * 存在的理由：不这样做的话 GameScene 里每个
 * `this.keys.consumePress(KEY.xxx)` 都要长出一个
 * `|| this.touch.consumePress('xxx')` 的分支。合流之后 GameScene
 * 不含任何设备判断——键鼠没接就是没有键盘边沿，触屏没接就是 moveDir 恒 null。
 */
export class Actions {
  constructor(private keys: Keys, private touch: Touch | null) {}

  consume(a: ActionName): boolean {
    if (this.keys.consumePress(KEY_OF[a])) return true
    return this.touch?.consumePress(a) ?? false
  }

  get moveDir(): number | null {
    return this.touch?.moveDir ?? null
  }
}
```

- [ ] **Step 6: 写 `client/ui/TouchControls.ts`**

只画，不判定命中（命中在 `Touch` 里）。

```ts
import Phaser from 'phaser'
import type { Touch } from '../input/Touch'
import { buttonLayout, effectiveUiScale, type ButtonRect } from './layout'

export interface ControlsView {
  /** 技能名与冷却，画在技能按钮上 */
  skillName: string
  skillCd: number
  hasSkill: boolean
  attackName: string
  attackCd: number
  medicineCount: number
  pickupAvailable: boolean
}

const STICK_BASE_R = 52
const STICK_CAP_R = 22

/**
 * 摇杆与按钮的绘制。命中测试不在这里——那是 Touch 层的事，
 * 这样改按钮位置只用改 layout.ts 一处，绘制与命中不会跑偏。
 */
export class TouchControls {
  private g: Phaser.GameObjects.Graphics
  private labels = new Map<string, Phaser.GameObjects.Text>()
  private buttons: ButtonRect[] = []

  constructor(private scene: Phaser.Scene, private touch: Touch) {
    this.g = scene.add.graphics().setScrollFactor(0).setDepth(130)
    this.layout()
  }

  layout(): void {
    const v = { w: this.scene.scale.width, h: this.scene.scale.height }
    const ui = effectiveUiScale(v, true)
    this.buttons = buttonLayout(v, ui)
    for (const b of this.buttons) {
      let t = this.labels.get(b.id)
      if (!t) {
        t = this.scene.add.text(0, 0, '', { fontSize: '12px', color: '#e6e6ea' })
          .setOrigin(0.5).setScrollFactor(0).setDepth(131)
        this.labels.set(b.id, t)
      }
      t.setPosition(b.cx, b.cy).setFontSize(`${Math.round(12 * ui)}px`)
    }
  }

  update(view: ControlsView): void {
    const g = this.g
    g.clear()

    // 摇杆：只在按住时画，浮动原点
    const st = this.touch.stickOffset
    if (st) {
      g.fillStyle(0x000000, 0.28)
      g.fillCircle(st.ox, st.oy, STICK_BASE_R)
      g.lineStyle(2, 0x8b90a0, 0.7)
      g.strokeCircle(st.ox, st.oy, STICK_BASE_R)
      g.fillStyle(0x4f9dff, 0.85)
      g.fillCircle(st.ox + st.dx, st.oy + st.dy, STICK_CAP_R)
    }

    for (const b of this.buttons) {
      if (b.id === 'pickup' && !view.pickupAvailable) {
        this.labels.get(b.id)?.setVisible(false)
        continue
      }
      const cool = (b.id === 'attack' && view.attackCd > 0)
        || (b.id === 'skill' && (view.skillCd > 0 || !view.hasSkill))
      g.fillStyle(0x11141c, cool ? 0.5 : 0.78)
      g.fillCircle(b.cx, b.cy, b.r)
      g.lineStyle(2, cool ? 0x3a3f4b : 0x4f9dff, 0.9)
      g.strokeCircle(b.cx, b.cy, b.r)

      const t = this.labels.get(b.id)!
      t.setVisible(true)
      t.setText(labelOf(b.id, view))
      t.setColor(cool ? '#7b8095' : '#e6e6ea')
    }
  }
}

function labelOf(id: ButtonRect['id'], v: ControlsView): string {
  switch (id) {
    case 'attack':
      return v.attackCd > 0 ? v.attackCd.toFixed(1) : v.attackName
    case 'skill':
      if (!v.hasSkill) return '未习得'
      return v.skillCd > 0 ? v.skillCd.toFixed(1) : v.skillName
    case 'medicine':
      return `药 ${v.medicineCount}`
    case 'pickup':
      return '拾取'
    case 'bag':
      return '包'
    case 'chat':
      return '话'
  }
}
```

- [ ] **Step 7: UiScene 持有 TouchControls，GameScene 接 Actions**

`UiScene.create()`：

```ts
    this.touch = isTouchDevice() ? new Touch() : null
    if (this.touch) {
      this.touch.attach(this)
      this.controls = new TouchControls(this, this.touch)
    }
```

并在 `update()` 里 `this.controls?.update(view)`；`view` 由 GameScene 通过
`'controls'` 事件送来。`Touch` 实例要让 GameScene 拿到——UiScene 暴露
`get touchInput(): Touch | null`。

`GameScene.create()`：

```ts
    const ui = this.scene.get('ui') as UiScene
    this.actions = new Actions(this.keys, ui.touchInput)
```

`GameScene.update()` 里六处 `this.keys.consumePress(KEY.x)` 换成
`this.actions.consume('x')`。`KEY` 的 import 若不再使用就删掉。

摇杆方向每帧转成命令（只在**变化时**发，不变就不发，省带宽也省命令配额）：

```ts
    // 摇杆：方向变了才发命令，松手发 stop。
    // MAX_CMDS_PER_SEC 是 20，每帧都发会被服务端抹成 null。
    const dir = this.actions.moveDir
    if (dir !== this.lastSentDir) {
      this.pendingCmd = dir === null ? { type: 'stop' } : { type: 'moveDir', dir }
      this.lastSentDir = dir
    }
```

- [ ] **Step 8: 跑 typecheck、测试、桌面截图对比**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npm run typecheck && npm test
npx tsx scripts/shot.mjs --out /tmp/after-t6.png
node -e '
const {readFileSync}=require("fs");
console.log(readFileSync("/tmp/base-ui.png").equals(readFileSync("/tmp/after-t6.png")) ? "逐字节相同" : "不同");'
```

Expected: 全绿；桌面截图仍逐字节相同（`isTouchDevice()` 为 false 时
`Touch` 与 `TouchControls` 都不创建）。

- [ ] **Step 9: 提交**

```bash
git add client/input/Touch.ts client/input/Actions.ts client/ui/TouchControls.ts client/ui/layout.ts client/scenes/ tests/ui.layout.test.ts
git commit -m "$(cat <<'EOF'
feat: 触屏摇杆与按钮，键鼠与触屏在 Actions 合流

GameScene 里不含任何 if (isMobile)。不合流的话每个
keys.consumePress(KEY.xxx) 都要长出一个 || touch.consumePress('xxx')。

三条边界：
- layout.ts 只算按钮位置（纯函数，可单测：命中框 ≥ 44、两两不重叠、
  不出视口）
- Touch.ts 只做命中与触点 → 意图的翻译，沿用 Mouse.ts 那条「不做语义判断」
- TouchControls.ts 只画。改按钮位置只动 layout.ts 一处，绘制与命中不会跑偏

触点在按下那一刻判定一次角色并锁定：不锁的话手指从摇杆区拖到按钮上
会跨角色跳变。

摇杆方向只在变化时发命令。MAX_CMDS_PER_SEC 是 20，每帧都发会被服务端
抹成 null。

手机上不出「停手」按钮 —— 摇杆松手即停。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 7: 自动索敌、拖动瞄准、出画箭头

**Files:**
- Modify: `client/render/project.ts`（`visibleWorldRect`）
- Modify: `client/scenes/GameScene.ts`（`autoTarget` / 触屏瞄准 / 出画箭头 / 相机 zoom）

**Interfaces:**
- Consumes: `Touch.aimNorm` / `consumeAimRelease` / `consumeAttack` / `consumeTaps`（Task 6）、`cameraZoomFor`（Task 3）
- Produces: `export function visibleWorldRect(cam: Phaser.Cameras.Scene2D.Camera, inset: number): { x0: number; y0: number; x1: number; y1: number }`

- [ ] **Step 1: 在 `client/render/project.ts` 加 `visibleWorldRect`**

```ts
/**
 * 相机可视区域反投影回**世界坐标**。
 * inset 向内收缩（用 MOB_R，让边缘半露的怪也算可见）。
 *
 * 放在这里而不是 GameScene：Y_SCALE 只有本文件知道，这条契约不能破。
 */
export function visibleWorldRect(
  cam: Phaser.Cameras.Scene2D.Camera, inset = 0,
): { x0: number; y0: number; x1: number; y1: number } {
  const v = cam.worldView
  return {
    x0: v.x + inset,
    x1: v.right - inset,
    y0: worldYOf(v.y) + inset,
    y1: worldYOf(v.bottom) - inset,
  }
}
```

- [ ] **Step 2: GameScene 设相机 zoom**

`create()` 里 `this.cameras.main.setBounds(...)` 之后加：

```ts
    // 触屏端按短边缩放；桌面端恒为 1，现有观感一个像素都不动
    this.applyCameraZoom()
    this.scale.on('resize', () => this.applyCameraZoom())
```

```ts
  private applyCameraZoom(): void {
    const v = { w: this.scale.width, h: this.scale.height }
    this.cameras.main.setZoom(cameraZoomFor(v, isTouchDevice()))
  }
```

- [ ] **Step 3: 自动索敌**

```ts
  /**
   * 自动索敌：可视矩形内、离自己最近的活怪。
   *
   * 限在可视矩形内是必须的：竖屏横向只看到 ±210 世界单位，而游侠射程 330，
   * 不限的话会锁到画面外的怪，玩家看着自己在打空气。
   */
  private autoTarget(): string | null {
    const me = this.recon.local
    const r = visibleWorldRect(this.cameras.main, MOB_R)
    let best: string | null = null
    let bestD = Infinity
    for (const m of this.latestMobs) {
      if (m.dead) continue
      if (m.x < r.x0 || m.x > r.x1 || m.y < r.y0 || m.y > r.y1) continue
      const d = Math.hypot(m.x - me.x, m.y - me.y)
      if (d < bestD) {
        bestD = d
        best = m.id
      }
    }
    return best
  }
```

`update()` 里：

```ts
    if (this.touch?.consumeAttack()) {
      const id = this.autoTarget()
      if (id) this.pendingCmd = { type: 'attackTarget', id }
      else this.notice('附近没有目标')
    }
```

战场轻点走现有 `pickMob`：

```ts
    for (const t of this.touch?.consumeTaps() ?? []) {
      const wx = this.cameras.main.getWorldPoint(t.x, t.y).x
      const wy = worldYOf(this.cameras.main.getWorldPoint(t.x, t.y).y)
      const id = this.pickMob(wx, wy)
      if (id) this.pendingCmd = { type: 'attackTarget', id }
    }
```

- [ ] **Step 4: 触屏拖动瞄准**

`Touch.needsAim` 每帧由 GameScene 写：

```ts
    if (this.touch) {
      const kind = CLASSES[this.recon.local.cls].skill.kind
      this.touch.needsAim = kind === 'ground_aoe' || kind === 'line_aoe' || kind === 'arrow_field'
    }
```

瞄准中画指示圈（复用现有 `renderTelegraphs` 的 `aiming` 分支），落点换算：

```ts
  /** 拖动偏移 → 世界落点。偏移归一化后乘技能最大射程 */
  private aimLanding(nx: number, ny: number): Waypoint {
    const me = this.recon.local
    const range = CLASSES[me.cls].skill.range
    return { x: me.x + nx * range, y: me.y + ny * range / Y_SCALE }
  }
```

> `ny` 要除以 `Y_SCALE`：手指在屏幕上纵向拖 N 像素，对应的世界纵向距离是
> `N / Y_SCALE`。不除的话竖着放技能的射程只有横着的 60%。

松手释放：

```ts
    const rel = this.touch?.consumeAimRelease()
    if (rel) {
      const n = Math.hypot(rel.dx, rel.dy)
      if (n > 1) {
        const l = this.aimLanding(rel.dx / n, rel.dy / n)
        this.pendingCmd = { type: 'cast', x: l.x, y: l.y }
      }
    }
```

- [ ] **Step 5: 出画目标的边缘箭头**

在 `renderCursor()` 里追加：

```ts
  /**
   * 锁定目标出画时在屏幕边缘画箭头。
   * 竖屏横向只看到 ±210 世界单位而游侠射程 330，不画的话玩家不知道在打谁。
   */
  private renderOffscreenArrow(): void {
    const me = this.recon.local
    if (!me.targetId) return
    const m = this.latestMobs.find((x) => x.id === me.targetId)
    if (!m || m.dead) return
    const r = visibleWorldRect(this.cameras.main, 0)
    if (m.x >= r.x0 && m.x <= r.x1 && m.y >= r.y0 && m.y <= r.y1) return
    // 世界方向 → 屏幕方向（纵向压 Y_SCALE），画在视口边缘
    // ...实现按现有 Graphics 用法
  }
```

- [ ] **Step 6: 跑 typecheck、测试、桌面截图对比、手机截图目视**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npm run typecheck && npm test
npx tsx scripts/shot.mjs --out /tmp/after-t7.png
node -e '
const {readFileSync}=require("fs");
console.log(readFileSync("/tmp/base-ui.png").equals(readFileSync("/tmp/after-t7.png")) ? "逐字节相同" : "不同");'
```

Expected: 全绿；桌面逐字节相同。

- [ ] **Step 7: 提交**

```bash
git add client/render/project.ts client/scenes/GameScene.ts
git commit -m "$(cat <<'EOF'
feat: 自动索敌限可视矩形、拖动瞄准、出画目标的边缘箭头

索敌限在可视矩形内是必须的而不是优化：竖屏横向只看到 ±210 世界单位，
而游侠射程 330、阴阳士 280。不限的话会锁到画面外的怪，玩家看着自己
在打空气。反投影放在 project.ts —— Y_SCALE 只有那个文件知道。

拖动瞄准的纵向偏移要除 Y_SCALE：手指在屏幕上纵向拖 N 像素对应的世界
纵向距离是 N / Y_SCALE，不除的话竖着放技能的射程只有横着的 60%。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 8: 加入页 HTML 适配

**Files:**
- Modify: `client/index.html`

- [ ] **Step 1: viewport meta 与全局触摸行为**

```html
    <meta name="viewport"
      content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no" />
```

`html, body` 的样式里加：

```css
      html, body { margin: 0; height: 100%; background: #14161c; overflow: hidden;
        font-family: "PingFang SC", "Microsoft YaHei", sans-serif; color: #e6e6ea;
        /* 不加这两条，拖摇杆会滚页面 / 触发下拉刷新 */
        touch-action: none; overscroll-behavior: none;
        -webkit-user-select: none; user-select: none; }
```

- [ ] **Step 2: 六个职业在窄屏换行**

```css
      #classes { display: flex; gap: 10px; flex-wrap: wrap; justify-content: center;
        max-width: 92vw; }
      @media (max-width: 480px) {
        #classes { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 88vw; }
        #classes label { padding: 12px 10px; text-align: center; }
        #join h1 { font-size: 20px; }
        #chat-input { width: 84vw; }
      }
```

- [ ] **Step 3: 触屏操作说明**

`#hint` 之后再加一段，用 CSS 按指针类型切换，**不用 JS**：

```html
      <p id="hint">
        右键点地 移动　右键点怪 普攻（锁定必中，会自动走进射程）<br />
        Q 技能　S 停手　D 金创药　C 拾取　F2 背包　Enter 聊天<br />
        <span class="dim">部分技能按 Q 后先出指示圈选落点或方向，左键确认、右键取消</span>
      </p>
      <!--
        操作说明必须和实际操作对得上。键鼠那套对应 client/input/Keys.ts，
        触屏那套对应 client/ui/layout.ts 的 buttonLayout 与
        client/input/Touch.ts。上次转俯视角时八项里四项没跟着改，别重犯。
      -->
      <p id="hint-touch">
        左半屏按住拖动 = 摇杆移动（松手即停）　右下大圆 = 普攻（自动索敌）<br />
        Q 圈 = 技能，要瞄的按住拖方向、松手释放、向上拖出取消<br />
        <span class="dim">轻点怪可手动切目标　药 / 拾取 / 包 / 话 各一个按钮，拾取只在脚边有掉落时出现</span>
      </p>
```

```css
      #hint-touch { display: none; font-size: 12px; color: #8b90a0;
        line-height: 1.8; text-align: center; }
      @media (pointer: coarse) {
        #hint { display: none; }
        #hint-touch { display: block; }
      }
```

- [ ] **Step 4: 验入场页在两种视口下都排得下**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npx tsx scripts/shot.mjs --join-screen --out /tmp/join-desktop.png
```

用 Read 工具打开确认桌面入场页没变形。手机视口的验证等 Task 10 的
`--viewport` flag 做好之后再补。

- [ ] **Step 5: 提交**

```bash
git add client/index.html
git commit -m "$(cat <<'EOF'
feat: 入场页适配窄屏，触屏操作说明单独一套

touch-action: none 与 overscroll-behavior: none 不加的话拖摇杆会滚页面、
在 Safari 上还会触发下拉刷新。

六个职业的单行 flex 在 390 宽上会溢出，窄屏改两列 grid。

操作说明按 (pointer: coarse) 用纯 CSS 切换，不写 JS。index.html 里那段
注释记着「操作说明必须和 Keys.ts 对得上」——上次转俯视角时八项里四项
没跟着改，其中 S 最误导。这次触屏那套对应 buttonLayout 与 Touch.ts，
注释里写明了。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 9: 性能降级

**Files:**
- Modify: `client/render/Effects.ts`（`FX_SCALE`）
- Modify: `client/render/ground.ts`（烤图分辨率跟 DPR）
- Modify: `client/scenes/GameScene.ts`（震动幅度）

**Interfaces:**
- Consumes: `isTouchDevice` / `pixelRatio`（Task 3）
- Produces: `export const FX_SCALE: number`（`client/render/Effects.ts`）

- [ ] **Step 1: `FX_SCALE`**

`client/render/Effects.ts` 顶部：

```ts
/**
 * 触屏端把粒子量砍半。中端安卓的目标是 ≥ 30fps，而六职业同屏的特效量不小。
 * **从这一处读**，别在各个函数里各写一遍 isTouchDevice()。
 */
export const FX_SCALE = isTouchDevice() ? 0.5 : 1
```

把文件里所有粒子/尘土/碎片的**数量**乘 `FX_SCALE` 后 `Math.max(1, Math.round(...))`
（至少留一个，否则命中火花会整个消失）。**半径与射程一律不动**——
那些必须从 `AttackSpec` 现算，是验收方式本身。

- [ ] **Step 2: 烤图分辨率跟 DPR**

`client/render/ground.ts` 里 `RenderTexture` 的创建处，宽高乘 `pixelRatio()`
并对绘制做同比例缩放。若现有实现是按世界尺寸建纹理，改成
`Math.ceil(w * pixelRatio())` 并 `setScale(1 / pixelRatio())`。

- [ ] **Step 3: 震动幅度**

`GameScene` 里 `this.cameras.main.shake(heavy ? 150 : 90, heavy ? 0.006 : 0.003)`
改成：

```ts
      // 手机是握在手里的，同样幅度体感更强，砍半
      const k = isTouchDevice() ? 0.5 : 1
      if (onMe) this.cameras.main.shake(heavy ? 150 : 90, (heavy ? 0.006 : 0.003) * k)
```

- [ ] **Step 4: 跑 typecheck、测试、桌面截图对比**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npm run typecheck && npm test
npx tsx scripts/shot.mjs --cls yinyangshi --skill --freeze 120 --out /tmp/after-t9.png
```

Expected: 全绿。桌面端 `FX_SCALE` 为 1、headless DPR 为 1，所以特效图
应与改动前一致（可另存一张基线对比）。

- [ ] **Step 5: 提交**

```bash
git add client/render/Effects.ts client/render/ground.ts client/scenes/GameScene.ts
git commit -m "$(cat <<'EOF'
perf: 触屏端粒子砍半、烤图分辨率跟 DPR、震动幅度砍半

目标是中端安卓 ≥ 30fps。FX_SCALE 从一处读，不在各个函数里各写一遍
isTouchDevice()。只砍数量，半径与射程一律不动——那些必须从 AttackSpec
现算，「画的就是判定框本身」是这套特效的验收方式。

地面烤图原先分辨率固定。README 记着这三层烤图是 52→60fps 的来源，
不跟 DPR 会在高 DPR 机上翻倍开销。

震动砍半：手机是握在手里的，同样幅度体感更强。

桌面端 FX_SCALE 恒为 1、headless DPR 恒为 1，观感零变化。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 10: 验收 —— 截图脚本、端到端、README

**Files:**
- Modify: `scripts/shot.mjs`（`--viewport` / `--touch`）
- Create: `scripts/smoke-touch.mjs`
- Modify: `README.md`

- [ ] **Step 1: `shot.mjs` 加 `--viewport`**

`OPT` 里加：

```js
  viewport: arg('viewport', null),  // "390x844"，开设备模拟（mobile + 触摸）
  touch: !!arg('touch', false),     // 用真实触摸事件而不是合成鼠标
```

`Page.enable` 之后、`Page.navigate` 之前插：

```js
if (OPT.viewport) {
  const [w, h] = String(OPT.viewport).split('x').map(Number)
  await send('Emulation.setDeviceMetricsOverride', {
    width: w, height: h, deviceScaleFactor: 3, mobile: true,
    screenOrientation: { type: w > h ? 'landscapePrimary' : 'portraitPrimary',
      angle: w > h ? 90 : 0 },
  })
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
  console.log(`设备模拟 ${w}×${h} DPR 3 ${w > h ? '横屏' : '竖屏'}`)
}
```

URL 加 `?touch=1`（`--viewport` 或 `--touch` 任一开启时），
保证 `isTouchDevice()` 在 headless 里也返回 true。

`--touch` 的点击走：

```js
async function tap(cssX, cssY) {
  const pt = [{ x: cssX, y: cssY, radiusX: 8, radiusY: 8, force: 1, id: 1 }]
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pt })
  await new Promise((r) => setTimeout(r, 60))
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
}
```

- [ ] **Step 2: 出三张手机图目视**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npx tsx scripts/shot.mjs --viewport 390x844 --join-screen --out /tmp/m-join.png
npx tsx scripts/shot.mjs --viewport 390x844 --mobs-near --out /tmp/m-portrait.png
npx tsx scripts/shot.mjs --viewport 844x390 --mobs-near --out /tmp/m-landscape.png
```

用 Read 工具逐张看：入场页六个职业排两列不溢出；竖屏与横屏的
HUD 在左上、按钮在右下、都没被裁掉；按钮大小看起来能用拇指点。
不对就回去调 `buttonLayout` 的常数。

- [ ] **Step 3: 写 `scripts/smoke-touch.mjs`**

照 `scripts/smoke.mjs` 的结构：起真服务器 + 无头 Chromium + 设备模拟，
然后用 `Input.dispatchTouchEvent` 走完整链路，最后开一个 WebSocket
观察服务端状态来断言。

```js
// 端到端：真服务器 + 真浏览器 + 真触摸事件，验触屏这条链路能打通。
// 不 mock 任何一层 —— 摇杆的方向要经过量化、协议校验、权威模拟才算真的动了。
//
// 用法：npx tsx scripts/smoke-touch.mjs
// 退出码非 0 即失败。
```

断言四条：

1. **摇杆移动**：在左半屏按下并拖到 (ox+60, oy) 保持 800ms，
   松手后玩家的 `x` 比初始大 ≥ 100，且 `y` 变化 < 20。
2. **松手即停**：再等 500ms，`x` 不再变化（差 < 1）。
3. **普攻自动索敌**：`--mobs-near` 把怪拉到身边后点普攻按钮，
   800ms 内有一只怪 `hp < maxHp`。
4. **技能**：捡到秘籍后点技能按钮（不需要瞄的职业用剑侍），
   `skillCd > 0`。

按钮的 CSS 坐标从页面里读，不硬编码：

```js
const rects = await evaluate(`
  (() => {
    const s = window.__game.scene.getScene('ui');
    return JSON.stringify(s.buttonRectsForTest());
  })()
`)
```

因此 `UiScene` 要暴露一个 `buttonRectsForTest(): ButtonRect[]`
（直接返回 `buttonLayout(...)` 的结果，脚本才不用复刻布局算术）。

- [ ] **Step 4: 跑它**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npx tsx scripts/smoke-touch.mjs; echo "退出码 $?"
```

Expected: 退出码 0，四条断言都打印通过。

- [ ] **Step 5: 帧率门槛**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npx tsx scripts/shot.mjs --viewport 390x844 --bots 6 --move --out /tmp/m-fps.png
```

Expected: 打印的 `smoothedFps` ≥ 30。低于 30 就把 `FX_SCALE` 再降
或把烤图 DPR 封到 1.5，然后重跑。

- [ ] **Step 6: 全量回归**

```bash
unset -f node npm npx nvm 2>/dev/null; export PATH=/opt/homebrew/bin:$PATH
npm run typecheck && npm test
for s in smoke smoke-skills smoke-progress smoke-loot smoke-save smoke-death smoke-reconnect smoke-touch; do
  echo "=== $s ==="; npx tsx scripts/$s.mjs || { echo "FAILED: $s"; break; }
done
```

Expected: typecheck 通过、测试全绿、八个脚本全部退出码 0。

- [ ] **Step 7: 更新 README**

「操作」一节的表格加一列「触屏」：

| 功能 | 键鼠 | 触屏 |
|---|---|---|
| 移动 | 右键点地 | 左半屏按住拖动（摇杆，松手即停） |
| 普攻 | 右键点怪 | 右下大圆（自动索敌，只锁画面内的怪）；也可轻点怪切目标 |
| 技能 | `Q` | Q 圈；要瞄的按住拖方向、松手释放、向上拖出取消 |
| 停手 | `S` | 不需要，摇杆松手即停 |
| 金创药 | `D` | 药按钮 |
| 拾取 | `C` | 拾取按钮（只在脚边有掉落时出现） |
| 背包 | `F2` | 包图标 |
| 聊天 | Enter | 话图标 |

「架构一句话」一节加：

```
横竖屏都支持，画布全出血（Scale.RESIZE）。触屏端相机按短边缩放，
UI 在一个独立的 zoom 恒为 1 的 Scene 里——Phaser 的相机 zoom 会连
setScrollFactor(0) 的对象一起缩，按钮缩到 44px 以下就点不着了。

摇杆推翻了「没有按住型输入」那条设计决定：新增 moveDir 命令，
方向量化成 0..255 整数，与 path 互斥，落点判定用与 settle 相同的网格。
```

「测试」一节的脚本清单加一行：

```
npx tsx scripts/smoke-touch.mjs   # 触屏链路：真触摸事件走摇杆/普攻/技能
```

- [ ] **Step 8: 提交**

```bash
git add scripts/shot.mjs scripts/smoke-touch.mjs client/scenes/UiScene.ts README.md
git commit -m "$(cat <<'EOF'
test: 手机端验收 —— 设备模拟截图、真触摸端到端、README 跟上

shot.mjs 的 --viewport 走 CDP 的 Emulation.setDeviceMetricsOverride
（mobile + DPR 3 + 屏幕方向），--touch 走 Input.dispatchTouchEvent。
不 mock 触摸：摇杆的方向要经过量化、协议校验、权威模拟才算真的动了。

smoke-touch.mjs 的按钮坐标从页面里读（UiScene.buttonRectsForTest），
不在脚本里复刻布局算术——复刻一份就会和 layout.ts 漂开。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>
EOF
)"
```

---

## Self-Review

**Spec 覆盖**

| Spec 节 | 落在哪个 Task |
|---|---|
| §2 输入层合流 / 触点角色 / 设备判定 | Task 6（`Touch` / `Actions`）、Task 3（`isTouchDevice`） |
| §3.1~3.2 `moveDir` 数据形状与语义 | Task 1 |
| §3.3 摇杆按住不追击 | Task 1 Step 4f |
| §3.4 `SelfNet.moveDir` 防发散 | Task 2 |
| §4.1 画布全出血 | Task 3 |
| §4.2 相机缩放 | Task 3（公式）+ Task 7 Step 2（生效） |
| §4.3 竖屏窄视野的两条补偿 | Task 7 Step 3（索敌限可视矩形）、Step 5（边缘箭头） |
| §5 UI 独立成 Scene | Task 4 |
| §6.1 布局 | Task 6 Step 3（`buttonLayout`）、Task 5（HUD/背包） |
| §6.2 砍停手按钮 / 上下文拾取 / 窄屏背包 / 拖动瞄准 / 聊天 | Task 6（前三项）、Task 7 Step 4（瞄准）、Task 6（聊天图标） |
| §6.3 重排 | Task 5 Step 3、Task 6 Step 7 |
| §6.4 加入页 | Task 8 |
| §7 性能降级四条 | Task 9（DPR 封顶在 Task 3 Step 5） |
| §8.1 截图 flag | Task 10 Step 1 |
| §8.2 端到端 | Task 10 Step 3 |
| §8.3 四组单测 | Task 1（`sim.movedir`）、Task 2（`protocol` / `reconciler.movedir`）、Task 3+6（`ui.layout`） |
| §8.4 四条门槛 | Task 10 Step 5/6，桌面逐像素在 Task 4~9 每个 Step 都查 |

无遗漏。

**类型一致性**

- `PlayerState.moveDir: number | null`（Task 1）→ `SelfNet.moveDir: number | null`（Task 2）→ `base.moveDir = self.moveDir`（Task 2）：一致。
- `quantizeDir(dx, dy): number` 在 Task 1 定义，Task 6 的 `Touch.onMove` 使用：一致。
- `effectiveUiScale(v, touch)` 在 Task 5 Step 1 定义，Task 5/6 使用；`tests/ui.layout.test.ts` 在 Task 6 Step 1 也 import 它，所以 **Task 5 必须在 Task 6 之前完成**。已按顺序排。
- `ButtonRect.id` 是字面量联合，`ActionName` 不含 `'attack'`——Task 6 Step 4 里 `attack` 走独立的 `consumeAttack()` 通道，不混进 `pressed` 集合。一致。
- `buttonLayout(v, ui)` 返回 6 项且不含 `'stop'`，与 Task 6 Step 1 的两个用例对得上。

**已知的实现期风险（不是 placeholder，是要现场定的量）**

1. Task 3 Step 5 的 `resolution` 字段可能不在当前 Phaser 版本的 `GameConfig` 类型里。Step 5 里已写明兜底路径。
2. Task 6 Step 3 的 `74 / 54 / 44 / 10 / 16` 是初值，靠 Step 3 的单测收敛。
3. Task 9 Step 2 的烤图改法取决于 `ground.ts` 现有的 `RenderTexture` 用法，Step 2 给了两种写法，以现有代码为准。
