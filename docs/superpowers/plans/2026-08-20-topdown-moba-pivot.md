# 俯视角 MOBA 操作转向 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把巴郡东郊 demo 从横版 2D 动作改成俯视角右键移动的 MOBA 操作，玩法（打怪练级掉秘籍）不变。

**Architecture:** 世界坐标变成 2400×2400 的地面平面，实体是圆、`x/y` 是圆心。移动靠确定性整数网格 A*（`shared/pathfind.ts`）算路径、存进 `PlayerState.path`、每子步沿 waypoint 推进——因此 `stepPlayer` 仍是纯函数，两端跑同一份实现，预测和解不变。普攻改锁定必中，技能保留圆形几何判定。渲染层用 `screen.y = world.y × 0.6 − height` 做伪 2.5D，模拟层不知道投影存在。

**Tech Stack:** TypeScript（ESM）、Phaser 3.90（渲染，全 Graphics 无素材）、ws（WebSocket）、better-sqlite3（存档）、Vitest（测试）、Vite（客户端构建）。

## Global Constraints

- 设计文档是 `docs/superpowers/specs/2026-08-20-topdown-moba-pivot-design.md`，**规格以它为准**，本计划只讲怎么落地。三处偏离见下面「对 spec 的三处修正」。
- **纯函数铁律**：`shared/` 下的模拟代码不引用任何环境 API，不碰 `Math.random`、不碰时钟。服务端与客户端调用同一份实现。
- **特效几何一律从 `CLASSES[cls]` 的 `AttackSpec` 现算，全文不写死任何半径、射程、命中盒尺寸。** 这是 `3d529a7` 立下的规矩，本次继续遵守。
- 实体坐标 `x / y` 是**圆心**（原来是 AABB 左上角）。碰撞半径 `PLAYER_R = 16`、`MOB_R = 18`；`PLAYER_W/H`、`MOB_W/H` 降级为纯渲染尺寸。
- 网格：`CELL = 32`，地图 2400×2400 → 75×75 = 5625 格。障碍按 `PLAYER_R = 16` 膨胀，判定用**严格相交**（恰好贴边算可通行）。
- A* 全程整数：代价 10/14，启发式 `14·min + 10·(max−min)`，邻居顺序写死 `E,SE,S,SW,W,NW,N,NE`，开表同 f 值按 cell 下标升序打破平手。**任何浮点比较都不得参与选路。**
- 中文注释、中文测试名，与仓库现有风格一致。每个 task 结束提交一次，提交信息用 `feat:` / `test:` / `refactor:` 前缀。
- 命令：`npm test`（Vitest 全量）、`npx vitest run tests/x.test.ts`（单文件）、`npm run typecheck`。
- **Node 用法注意**：本机 nvm 装了 shell 包装函数，直接跑 `node`/`npm` 会报错。每个新终端先执行
  ```bash
  unset -f node npm npx nvm 2>/dev/null; export PATH="/opt/homebrew/bin:$PATH"
  ```
  **必须是 Homebrew 那个 Node（v26.7.0，ABI 147）**，不能用 nvm 里最高的 v23.11.1（ABI 131）——
  `node_modules/better-sqlite3` 的原生产物是按 147 编译的，用 v23 会让
  `tests/persistence.test.ts` 等 3 个文件整片报
  `NODE_MODULE_VERSION 147 ... requires 131`。换 node 之后要么切回 Homebrew 的，
  要么按 README 跑 `npm rebuild better-sqlite3`。

### Cutover 窗口：Task 3 到 Task 10 之间 `npm run typecheck` 是红的

这次是类型层的整体替换，`MapDef.platforms`、`Input`、`Facing`、`melee_box` 这些被 `shared/`、`server/`、`client/` 三层共同引用。**Task 3 一开始删 `platforms`，全量编译就会红，直到 Task 11 客户端接完线才恢复绿。**

这不是失误，是这类改动的固有代价。窗口期内的验收方式：

- 每个 task 只跑**自己那个测试文件**（每个 task 的 Step 里写了确切命令），单文件跑通即算通过。
- Vitest 单文件模式只编译该文件的依赖闭包，所以 `shared/` 的测试在窗口期内能正常跑。
- **Task 11 是关门的那一步**：它必须让 `npm run typecheck` 与 `npm test` 全绿。走到 Task 11 还红着就不许往下走。
- Task 1、2 在窗口之前，Task 11、12 在窗口之后，这四个 task 要求全量绿。

### 对 spec 的三处修正（实测得出，spec 待回写）

**1. 输入流仍是每子步一条，不是稀疏命令流。** spec 第 4.5 节把 `Input` 换成稀疏 `Command`，但那样服务端就无法知道两条命令之间过了多少个子步，沿路径走的位移对不上，和解必然发散。

正确做法：保留「每子步一条输入、seq 与子步 1:1」的既有契约，只把载荷换成 `{ seq, cmd: Command | null }`——绝大多数子步 `cmd` 是 `null`。`MAX_INPUTS_PER_SEC = 90` 因此**保持不变**；`MAX_CMDS_PER_SEC = 20` 变成叠在上面的第二道闸，只对 `cmd !== null` 的子步计数，超限时把 `cmd` 抹成 `null` 而不是丢掉整个子步——这样 1:1 契约在被刷接口时也不破。

线上体积反而比现在小（`{seq,cmd:null}` 比 5 个布尔字段短）。README 里「无丢包时和解纠偏距离恒为 0」这条性质因此原样保住。

**2. `moveTarget` / `targetId` 进 `SelfNet` 而不是 `PlayerNet`。** 只有本人需要这两个字段（重连后重建路径用），别人不需要。放私有段比 spec 说的公开段更省带宽也更少暴露。

**3. §12.3 的 A* CPU 风险被高估约 100 倍，视线直连早退的覆盖率也被高估。** 用最终障碍布局实测（75×75 网格，障碍占 10.4%，4000 组随机可通行点对）：

| 指标 | spec 的估计 | 实测 |
|---|---|---|
| 视线直连早退覆盖率 | 「绝大多数」 | **26.5%** |
| A* 展开节点（均值 / 最大） | 最坏 5625 | **233 / 1847** |
| 400 次「LOS + 必要时 A*」耗时 | 有风险的量级 | **17.4 ms** |

400 次/秒是 20 人满编疯狂右键的上限，实测占单核 1.7%。结论：**§12.3 的缓解手段 3（`CELL` 32→48）不需要做**，手段 2（同 tick 每人只处理最后一条 `moveTo`）作为廉价保险仍然实现。反过来，早退只覆盖 26.5%，说明它主要价值是**路径质量**（避免走格心锯齿），不是性能。

## File Structure

**新增**

| 文件 | 职责 |
|---|---|
| `shared/pathfind.ts` | 纯格坐标的确定性 A*、整数 Bresenham 视线、最近可通行格 BFS。不认识世界坐标，不认识 `MapDef` |
| `client/render/project.ts` | 投影常量与换算（`Y_SCALE`、`screenY`、`worldYOf`、`drawWorldCircle`）。渲染层与鼠标层共用 |
| `client/input/Mouse.ts` | 只把鼠标按下翻译成 `{button, wx, wy}` 队列，不做语义判断 |
| `tests/sim.pathfind.test.ts` | A* 确定性、绕障、退化、视线 |
| `tests/map.test.ts` | 地图三条硬约束、分环与怪种对应 |
| `tests/sim.move.test.ts` | 沿路径推进、改道、停手、减速、击退钳制 |

**改形（职责变化）**

| 文件 | 从 | 到 |
|---|---|---|
| `shared/map.ts` | `Platform[]` + `terrainAt(x)` | `Obstacle[]` + `walkGrid` + `ringAt(x,y)` + `pathTo` + `clampToWalkable` |
| `shared/sim.ts` | 重力/跳跃/AABB 解算 | 沿路径推进 + 圆形世界 + 命令输入 |
| `shared/combat.ts` | AABB 命中盒工具 | 圆与射程判定（`circlesOverlap` / `inRange`） |
| `client/render/Sprites.ts` | `drawPlatforms` 三种台面材质 | `drawObstacles` 三环材质 + 竖立身体 |
| `client/render/Backdrop.ts` | 四层横版视差 | 三环地面材质，无视差 |

**删除**：`tests/sim.jump.test.ts`（453 行，跳跃可达性 BFS 与积分仿真随重力一起作废）。

---

### Task 1: 确定性网格 A*

`shared/pathfind.ts` 只认格坐标，不认识世界坐标也不认识 `MapDef`——这个边界是它能独立测的原因，也是 Task 3 能安心复用它的原因。本 task 不碰任何既有文件，全量编译保持绿。

**Files:**
- Create: `shared/pathfind.ts`
- Test: `tests/sim.pathfind.test.ts`

**Interfaces:**
- Consumes: 无（不依赖任何既有模块）
- Produces:
  ```ts
  export interface Grid { w: number; h: number; cells: Uint8Array }  // cells: 1 可通行 / 0 障碍
  export interface Cell { cx: number; cy: number }
  export function inBounds(g: Grid, cx: number, cy: number): boolean
  export function walkable(g: Grid, cx: number, cy: number): boolean
  export function lineOfSight(g: Grid, ax: number, ay: number, bx: number, by: number): boolean
  export function nearestWalkable(g: Grid, cx: number, cy: number): Cell | null
  export function aStar(g: Grid, sx: number, sy: number, tx: number, ty: number): Cell[]  // 不含起点，含终点
  export const NEIGHBOR_DX: readonly number[]
  export const NEIGHBOR_DY: readonly number[]
  ```

- [ ] **Step 1: 写失败的测试**

创建 `tests/sim.pathfind.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import {
  aStar, lineOfSight, nearestWalkable, walkable, type Grid,
} from '../shared/pathfind'

/** 用 ASCII 画网格：'#' 是障碍，其余可通行。行等长 */
function mkGrid(rows: string[]): Grid {
  const h = rows.length
  const w = rows[0].length
  const cells = new Uint8Array(w * h)
  rows.forEach((row, y) => {
    expect(row.length).toBe(w)
    for (let x = 0; x < w; x++) cells[y * w + x] = row[x] === '#' ? 0 : 1
  })
  return { w, h, cells }
}

/** 仓库既有的确定式伪随机（见 client/render/Sprites.ts），测试要可复现 */
function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

function randomGrid(w: number, h: number, seed: number, density: number): Grid {
  const rng = makeRng(seed)
  const cells = new Uint8Array(w * h).fill(1)
  for (let i = 0; i < w * h; i++) if (rng() < density) cells[i] = 0
  return { w, h, cells }
}

describe('aStar 确定性', () => {
  it('同一组起终点两次独立调用的输出数组严格相等', () => {
    const g = randomGrid(60, 60, 20260820, 0.18)
    const rng = makeRng(7)
    let compared = 0
    for (let i = 0; i < 200; i++) {
      const sx = Math.floor(rng() * g.w), sy = Math.floor(rng() * g.h)
      const tx = Math.floor(rng() * g.w), ty = Math.floor(rng() * g.h)
      if (!walkable(g, sx, sy) || !walkable(g, tx, ty)) continue
      const a = aStar(g, sx, sy, tx, ty)
      const b = aStar(g, sx, sy, tx, ty)
      expect(b).toEqual(a)
      compared++
    }
    // 别让 continue 把整条测试掏空
    expect(compared).toBeGreaterThan(100)
  })
})

describe('aStar 路径合法性', () => {
  const g = mkGrid([
    '..........',
    '..........',
    '..#####...',
    '....#.....',
    '....#.....',
    '....#.....',
    '..........',
    '..........',
  ])

  it('路径每一格可通行、逐格相邻、末格是终点、不含起点', () => {
    const path = aStar(g, 0, 4, 9, 4)
    expect(path.length).toBeGreaterThan(0)
    expect(path[path.length - 1]).toEqual({ cx: 9, cy: 4 })
    expect(path[0]).not.toEqual({ cx: 0, cy: 4 })
    let px = 0, py = 4
    for (const c of path) {
      expect(walkable(g, c.cx, c.cy)).toBe(true)
      expect(Math.max(Math.abs(c.cx - px), Math.abs(c.cy - py))).toBe(1)
      px = c.cx
      py = c.cy
    }
  })

  it('绕过 L 形墙而不穿墙', () => {
    const path = aStar(g, 0, 4, 9, 4)
    for (const c of path) expect(g.cells[c.cy * g.w + c.cx]).toBe(1)
    // 竖墙在 x=4、y=3..5，横墙在 y=2、x=2..6；必须从下方绕
    expect(path.some((c) => c.cy >= 6)).toBe(true)
  })

  it('不斜穿墙角：每一步对角移动的两个相邻正交格都可通行', () => {
    const corner = mkGrid([
      '....',
      '.#..',
      '..#.',
      '....',
    ])
    const path = aStar(corner, 1, 2, 2, 1)
    let px = 1, py = 2
    for (const c of path) {
      if (c.cx !== px && c.cy !== py) {
        expect(walkable(corner, c.cx, py)).toBe(true)
        expect(walkable(corner, px, c.cy)).toBe(true)
      }
      px = c.cx
      py = c.cy
    }
  })
})

describe('aStar 退化情形', () => {
  it('起终点同格返回空路径', () => {
    const g = mkGrid(['...', '...', '...'])
    expect(aStar(g, 1, 1, 1, 1)).toEqual([])
  })

  it('终点是障碍返回空路径（由调用方先做 nearestWalkable）', () => {
    const g = mkGrid(['...', '.#.', '...'])
    expect(aStar(g, 0, 0, 1, 1)).toEqual([])
  })

  it('起点被围死返回空路径且不超时', () => {
    const g = mkGrid([
      '#####',
      '#.###',
      '#####',
      '.....',
      '.....',
    ])
    expect(aStar(g, 1, 1, 4, 4)).toEqual([])
  })

  it('越界坐标返回空路径', () => {
    const g = mkGrid(['...', '...', '...'])
    expect(aStar(g, -1, 0, 2, 2)).toEqual([])
    expect(aStar(g, 0, 0, 3, 0)).toEqual([])
  })
})

describe('nearestWalkable', () => {
  it('本身可通行时原样返回', () => {
    const g = mkGrid(['...', '...', '...'])
    expect(nearestWalkable(g, 1, 1)).toEqual({ cx: 1, cy: 1 })
  })

  it('落在障碍里时给出最近的可通行格', () => {
    const g = mkGrid([
      '.....',
      '.###.',
      '.###.',
      '.###.',
      '.....',
    ])
    const n = nearestWalkable(g, 2, 2)!
    expect(walkable(g, n.cx, n.cy)).toBe(true)
    // 3×3 实心块的中心到四周任一空格的切比雪夫距离都是 2
    expect(Math.max(Math.abs(n.cx - 2), Math.abs(n.cy - 2))).toBe(2)
  })

  it('整张图都是障碍时返回 null', () => {
    expect(nearestWalkable(mkGrid(['##', '##']), 0, 0)).toBeNull()
  })

  it('同输入两次调用结果相同', () => {
    const g = randomGrid(40, 40, 99, 0.5)
    for (let i = 0; i < 50; i++) {
      const cx = i % 40, cy = (i * 7) % 40
      expect(nearestWalkable(g, cx, cy)).toEqual(nearestWalkable(g, cx, cy))
    }
  })
})

describe('lineOfSight', () => {
  it('空旷直线可见', () => {
    const g = mkGrid(['.....', '.....', '.....'])
    expect(lineOfSight(g, 0, 1, 4, 1)).toBe(true)
  })

  it('中间有障碍不可见', () => {
    const g = mkGrid(['.....', '..#..', '.....'])
    expect(lineOfSight(g, 0, 1, 4, 1)).toBe(false)
  })

  it('斜向穿过墙角缝隙不算可见', () => {
    const g = mkGrid([
      '...',
      '.#.',
      '#..',
    ])
    expect(lineOfSight(g, 0, 2, 2, 0)).toBe(false)
  })

  it('自己看自己可见；起点是障碍不可见', () => {
    const g = mkGrid(['..', '.#'])
    expect(lineOfSight(g, 0, 0, 0, 0)).toBe(true)
    expect(lineOfSight(g, 1, 1, 0, 0)).toBe(false)
  })
})
```

- [ ] **Step 2: 跑测试确认失败**

```
npx vitest run tests/sim.pathfind.test.ts
```
预期：FAIL，报 `Failed to resolve import "../shared/pathfind"`。

- [ ] **Step 3: 写实现**

创建 `shared/pathfind.ts`：

```ts
/**
 * 纯格坐标的确定性寻路。不认识世界坐标、不认识 MapDef——
 * 世界坐标那一层在 shared/map.ts。
 *
 * 「确定性」是这个模块存在的全部理由：服务端与客户端从同一 (起点, 终点)
 * 必须算出逐格相同的路径，否则预测和解会让角色沿两条不同的路走
 * （见 spec 第 12.1 节）。因此全程整数，**任何浮点比较都不得参与选路**：
 *   - 代价：正交 10、对角 14
 *   - 启发式：整数化八向距离 14·min + 10·(max−min)
 *   - 邻居顺序写死，见 NEIGHBOR_DX / DY
 *   - 开表同 f 值按 cell 下标升序打破平手
 */

export interface Grid {
  w: number
  h: number
  /** 长度 w*h，1 = 可通行，0 = 障碍 */
  cells: Uint8Array
}

export interface Cell {
  cx: number
  cy: number
}

/** E, SE, S, SW, W, NW, N, NE。偶数下标是正交，奇数是对角 */
export const NEIGHBOR_DX = [1, 1, 0, -1, -1, -1, 0, 1] as const
export const NEIGHBOR_DY = [0, 1, 1, 1, 0, -1, -1, -1] as const

export function inBounds(g: Grid, cx: number, cy: number): boolean {
  return cx >= 0 && cy >= 0 && cx < g.w && cy < g.h
}

export function walkable(g: Grid, cx: number, cy: number): boolean {
  return inBounds(g, cx, cy) && g.cells[cy * g.w + cx] === 1
}

/** 整数化八向距离。对角走 14、正交走 10，与代价同尺度，保证 h 不高估 */
function heuristic(ax: number, ay: number, bx: number, by: number): number {
  const dx = Math.abs(ax - bx)
  const dy = Math.abs(ay - by)
  const m = Math.min(dx, dy)
  return 14 * m + 10 * (Math.max(dx, dy) - m)
}

/**
 * 二元堆。比较键是 (f, cell)——同 f 值按 cell 下标升序，
 * 于是「先弹哪个」完全由输入决定，不依赖插入时序之外的任何东西。
 */
class OpenHeap {
  private fs: number[] = []
  private vs: number[] = []

  get size(): number {
    return this.vs.length
  }

  private less(a: number, b: number): boolean {
    return this.fs[a] < this.fs[b] || (this.fs[a] === this.fs[b] && this.vs[a] < this.vs[b])
  }

  private swap(a: number, b: number): void {
    const tf = this.fs[a]
    this.fs[a] = this.fs[b]
    this.fs[b] = tf
    const tv = this.vs[a]
    this.vs[a] = this.vs[b]
    this.vs[b] = tv
  }

  push(f: number, cell: number): void {
    this.fs.push(f)
    this.vs.push(cell)
    let i = this.vs.length - 1
    while (i > 0) {
      const p = (i - 1) >> 1
      if (!this.less(i, p)) break
      this.swap(i, p)
      i = p
    }
  }

  pop(): number {
    const top = this.vs[0]
    const lf = this.fs.pop()!
    const lv = this.vs.pop()!
    if (this.vs.length > 0) {
      this.fs[0] = lf
      this.vs[0] = lv
      let i = 0
      for (;;) {
        const l = i * 2 + 1
        const r = l + 1
        let m = i
        if (l < this.vs.length && this.less(l, m)) m = l
        if (r < this.vs.length && this.less(r, m)) m = r
        if (m === i) break
        this.swap(i, m)
        i = m
      }
    }
    return top
  }
}

/**
 * 整数 Bresenham 视线。两端都必须可通行，途中每一格都必须可通行。
 * 一步同时横竖移动时，额外要求两个相邻正交格都可通行——
 * 与 aStar 的禁止斜穿墙角保持同一条规则，否则「看得见但走不过去」。
 */
export function lineOfSight(
  g: Grid, ax: number, ay: number, bx: number, by: number,
): boolean {
  if (!inBounds(g, ax, ay) || !inBounds(g, bx, by)) return false
  let x = ax
  let y = ay
  const dx = Math.abs(bx - ax)
  const dy = Math.abs(by - ay)
  const sx = ax < bx ? 1 : -1
  const sy = ay < by ? 1 : -1
  let err = dx - dy
  for (;;) {
    if (!walkable(g, x, y)) return false
    if (x === bx && y === by) return true
    const e2 = 2 * err
    let mx = false
    let my = false
    if (e2 > -dy) {
      err -= dy
      mx = true
    }
    if (e2 < dx) {
      err += dx
      my = true
    }
    if (mx && my && (!walkable(g, x + sx, y) || !walkable(g, x, y + sy))) return false
    if (mx) x += sx
    if (my) y += sy
  }
}

/**
 * 离 (cx, cy) 最近的可通行格。玩家点在墙上时用，是 LoL 的行为。
 * BFS 的邻居顺序与 aStar 相同，所以「最近的那一格」的选取也是确定的。
 */
export function nearestWalkable(g: Grid, cx: number, cy: number): Cell | null {
  if (!inBounds(g, cx, cy)) return null
  if (walkable(g, cx, cy)) return { cx, cy }
  const seen = new Uint8Array(g.w * g.h)
  const start = cy * g.w + cx
  const queue = [start]
  seen[start] = 1
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head]
    const x = cur % g.w
    const y = (cur - x) / g.w
    for (let k = 0; k < 8; k++) {
      const nx = x + NEIGHBOR_DX[k]
      const ny = y + NEIGHBOR_DY[k]
      if (!inBounds(g, nx, ny)) continue
      const ni = ny * g.w + nx
      if (seen[ni]) continue
      seen[ni] = 1
      if (g.cells[ni] === 1) return { cx: nx, cy: ny }
      queue.push(ni)
    }
  }
  return null
}

function rebuild(came: Int32Array, start: number, goal: number, w: number): Cell[] {
  const out: Cell[] = []
  let cur = goal
  while (cur !== start && cur >= 0) {
    const cx = cur % w
    out.push({ cx, cy: (cur - cx) / w })
    cur = came[cur]
  }
  out.reverse()
  return out
}

/**
 * A*。返回不含起点、含终点的格序列；无路可走返回空数组。
 * 终点不可通行时**不**自动退化——调用方先用 nearestWalkable 挑落点，
 * 让「点到墙上怎么办」这个策略留在世界坐标那一层。
 */
export function aStar(
  g: Grid, sx: number, sy: number, tx: number, ty: number,
): Cell[] {
  if (!walkable(g, sx, sy) || !walkable(g, tx, ty)) return []
  if (sx === tx && sy === ty) return []

  const n = g.w * g.h
  const gScore = new Int32Array(n).fill(-1)
  const came = new Int32Array(n).fill(-1)
  const closed = new Uint8Array(n)
  const start = sy * g.w + sx
  const goal = ty * g.w + tx

  gScore[start] = 0
  const open = new OpenHeap()
  open.push(heuristic(sx, sy, tx, ty), start)

  while (open.size > 0) {
    const cur = open.pop()
    if (closed[cur]) continue
    closed[cur] = 1
    if (cur === goal) return rebuild(came, start, goal, g.w)

    const cx = cur % g.w
    const cy = (cur - cx) / g.w
    for (let k = 0; k < 8; k++) {
      const nx = cx + NEIGHBOR_DX[k]
      const ny = cy + NEIGHBOR_DY[k]
      if (!walkable(g, nx, ny)) continue
      // 禁止斜穿墙角：两个相邻正交格都得空着
      if (k % 2 === 1 && (!walkable(g, nx, cy) || !walkable(g, cx, ny))) continue
      const ni = ny * g.w + nx
      if (closed[ni]) continue
      const next = gScore[cur] + (k % 2 === 1 ? 14 : 10)
      if (gScore[ni] >= 0 && next >= gScore[ni]) continue
      gScore[ni] = next
      came[ni] = cur
      open.push(next + heuristic(nx, ny, tx, ty), ni)
    }
  }
  return []
}
```

- [ ] **Step 4: 跑测试确认通过**

```
npx vitest run tests/sim.pathfind.test.ts
```
预期：PASS，全部用例通过。

- [ ] **Step 5: 确认全量编译仍是绿的**

本 task 只加新文件，不该破坏任何既有代码。

```
npm run typecheck
npm test
```
预期：两条都通过。**这是进入 cutover 窗口前的最后一个全绿检查点。**

- [ ] **Step 6: 提交**

```bash
git add shared/pathfind.ts tests/sim.pathfind.test.ts
git commit -m "feat: 确定性整数网格 A*，两端逐格一致

全程整数：代价 10/14、启发式 14·min+10·(max−min)、邻居顺序写死、
开表同 f 按 cell 下标打破平手。没有任何浮点比较参与选路——
这是服务端与客户端算出同一条路径的前提（spec 12.1）。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 2: 新常量（纯增量，全量仍绿）

只往 `shared/constants.ts` 加东西，一个字都不删——`GRAVITY` 那批留到 Task 5 才删。所以本 task 结束时全量编译与全量测试仍应通过。

**Files:**
- Modify: `shared/constants.ts`
- Test: `tests/constants.test.ts`

**Interfaces:**
- Consumes: 无
- Produces: `CELL`、`MAP_W`、`MAP_H`、`GRID_W`、`GRID_H`、`CENTER_X`、`CENTER_Y`、`RING_INNER`、`RING_MID`、`PLAYER_R`、`MOB_R`、`PATROL_RADIUS`、`PATROL_OMEGA`、`WAYPOINT_EPS`、`MAX_CMDS_PER_SEC`（均为 `number`）

- [ ] **Step 1: 写失败的测试**

在 `tests/constants.test.ts` 的 `import` 行末尾补上新常量，并在文件末尾追加一个 describe：

```ts
// 第 2 行改成（保留 GRAVITY / JUMP_VELOCITY，Task 5 才删）：
import {
  TICK_RATE, TICK_DT, SIM_DT, GRAVITY, JUMP_VELOCITY, PLAYER_W, PLAYER_H,
  CELL, MAP_W, MAP_H, GRID_W, GRID_H, CENTER_X, CENTER_Y,
  RING_INNER, RING_MID, PLAYER_R, MOB_R,
  PATROL_RADIUS, PATROL_OMEGA, MAX_CMDS_PER_SEC, MAX_INPUTS_PER_SEC,
} from '../shared/constants'
```

```ts
describe('俯视角网格常量', () => {
  it('地图整除格子，格数与网格宽高一致', () => {
    expect(MAP_W).toBe(2400)
    expect(MAP_H).toBe(2400)
    expect(CELL).toBe(32)
    expect(MAP_W % CELL).toBe(0)
    expect(GRID_W).toBe(MAP_W / CELL)
    expect(GRID_H).toBe(MAP_H / CELL)
    expect(GRID_W * GRID_H).toBe(5625)
  })

  it('中心村在地图正中', () => {
    expect(CENTER_X).toBe(MAP_W / 2)
    expect(CENTER_Y).toBe(MAP_H / 2)
  })

  it('三环半径递增，且外环覆盖到地图角落', () => {
    expect(RING_INNER).toBeLessThan(RING_MID)
    expect(Math.hypot(MAP_W / 2, MAP_H / 2)).toBeGreaterThan(RING_MID)
  })

  it('碰撞半径是原包围盒的一半，膨胀量正好半格', () => {
    expect(PLAYER_R).toBe(PLAYER_W / 2)
    expect(PLAYER_R).toBe(CELL / 2)
    expect(MOB_R).toBeGreaterThan(PLAYER_R)
  })

  it('巡逻切向速度低于最慢的怪，否则怪永远追不上自己的巡逻点', () => {
    // 竹叶青 speed 60 是最慢的；切向速度 = ω × r
    expect(PATROL_OMEGA * PATROL_RADIUS).toBeLessThan(60)
  })

  it('命令闸比输入流闸严得多：输入每子步一条，命令是稀疏的', () => {
    expect(MAX_CMDS_PER_SEC).toBe(20)
    expect(MAX_INPUTS_PER_SEC).toBeGreaterThan(MAX_CMDS_PER_SEC)
  })
})
```

- [ ] **Step 2: 跑测试确认失败**

```
npx vitest run tests/constants.test.ts
```
预期：FAIL，报 `CELL` 等标识符不存在（TS 编译错误）。

- [ ] **Step 3: 写实现**

在 `shared/constants.ts` 的「房间与视口」一节之后插入：

```ts
// 俯视角网格
export const CELL = 32                 // 寻路格边长，正好一个玩家直径
export const MAP_W = 2400
export const MAP_H = 2400
export const GRID_W = MAP_W / CELL     // 75
export const GRID_H = MAP_H / CELL     // 75
export const CENTER_X = MAP_W / 2      // 中心村
export const CENTER_Y = MAP_H / 2
/** 分环半径。内环竹林、中环溪谷、外环古迹，越外的怪越强 */
export const RING_INNER = 550
export const RING_MID = 1050

// 圆形实体
// x/y 是圆心（横版时代是 AABB 左上角）。PLAYER_W/H 与 MOB_W/H 降级为渲染尺寸。
export const PLAYER_R = 16
export const MOB_R = 18
/** 走到离 waypoint 这么近就算到了，直接吸附过去，避免在点上来回抖 */
export const WAYPOINT_EPS = 4

// 怪物巡逻：绕出生点走定半径圆，角速度写死，无随机
export const PATROL_RADIUS = 120
/** 切向速度 = 0.4 × 120 = 48 px/s，低于最慢的竹叶青 60，所以怪跟得上自己的巡逻点 */
export const PATROL_OMEGA = 0.4
```

在「校验与限流」一节的 `MAX_INPUTS_PER_SEC` 之后插入：

```ts
/**
 * 命令闸。输入流仍是每子步一条（seq 与子步 1:1 是和解能收敛的前提，
 * 见 plan 的「对 spec 的三处修正」第 1 条），MAX_INPUTS_PER_SEC 管的是那个流；
 * 这一条只对 cmd !== null 的子步计数。超限时把 cmd 抹成 null 而不是丢掉子步——
 * 丢子步会破坏 1:1 契约，被刷接口时角色位置会两端不一致。
 */
export const MAX_CMDS_PER_SEC = 20
```

- [ ] **Step 4: 跑测试确认通过**

```
npx vitest run tests/constants.test.ts
```
预期：PASS。

- [ ] **Step 5: 确认全量仍绿**

```
npm run typecheck
npm test
```
预期：两条都通过。本 task 是纯增量，任何一条红了说明改错了地方。

- [ ] **Step 6: 提交**

```bash
git add shared/constants.ts tests/constants.test.ts
git commit -m "feat: 俯视角网格与圆形实体的常量

纯增量：GRAVITY 那批留到 sim.ts 重写时再删。
PATROL_OMEGA 取 0.4 而非 spec 的 0.5——切向速度 ω×r 必须低于
最慢的怪（竹叶青 60），否则怪追不上自己的巡逻点。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 3: 地图改形、网格烧制、刷怪点重排

**⚠️ cutover 窗口从这里开始。** 本 task 删掉 `MapDef.platforms`，`shared/sim.ts`、`client/render/Sprites.ts`、`client/scenes/GameScene.ts` 与三个既有测试会立刻编译不过。这是预期的，直到 Task 11 才恢复。本 task 只验 `tests/map.test.ts` 单文件。

`MOB_SPAWNS` 一起在这里改——刷怪点坐标属于地图布局，和障碍必须一起满足硬约束，拆开做没法验。

**下面这套障碍与刷怪点坐标已用一次性脚本实测验证过**：75×75 网格里障碍占 585 格（10.4%），从中心村泛洪可达 5040 格，等于全部可通行格（**零孤岛**），三条硬约束全过。**不要随手改这些数字**——改了就得重跑 `tests/map.test.ts`。

**Files:**
- Modify: `shared/map.ts`（整体重写）
- Modify: `shared/mobs.ts:69-101`（`SpawnPoint` 与 `MOB_SPAWNS`）
- Modify: `shared/types.ts`（只加 `Waypoint`，其余留给 Task 4）
- Test: `tests/map.test.ts`

**Interfaces:**
- Consumes: `Grid` / `Cell` / `aStar` / `lineOfSight` / `nearestWalkable` / `walkable`（Task 1）；`CELL` / `MAP_W` / `MAP_H` / `CENTER_X` / `CENTER_Y` / `RING_INNER` / `RING_MID` / `PLAYER_R`（Task 2）
- Produces:
  ```ts
  export interface Waypoint { x: number; y: number }            // 在 shared/types.ts
  export type Obstacle =
    | { shape: 'rect'; x: number; y: number; w: number; h: number }
    | { shape: 'circle'; x: number; y: number; r: number }
  export interface MapDef {
    id: string; name: string; width: number; height: number
    spawnX: number; spawnY: number; obstacles: Obstacle[]
  }
  export type Terrain = 'bamboo' | 'creek' | 'ruins'
  export const BAJUN_EAST: MapDef
  export function ringAt(x: number, y: number): Terrain
  export function walkGrid(map: MapDef): Grid                   // 带 WeakMap 缓存
  export function bakeGrid(map: MapDef, pad: number): Grid
  export function cellOf(x: number, y: number): Cell
  export function cellCenter(c: Cell): Waypoint
  export function blocked(map: MapDef, x: number, y: number, r: number): boolean
  export function clampToWalkable(map: MapDef, x: number, y: number): Waypoint
  export function pathTo(map: MapDef, fromX: number, fromY: number, toX: number, toY: number): Waypoint[]
  export interface SpawnPoint { id: string; type: MobType; x: number; y: number }   // 在 shared/mobs.ts
  ```
  `pathTo` 返回的 waypoint 序列**不含起点**，末点是精确落点（不是格心）。

- [ ] **Step 1: 写失败的测试**

创建 `tests/map.test.ts`：

```ts
import { describe, it, expect } from 'vitest'
import {
  BAJUN_EAST, blocked, cellOf, clampToWalkable, pathTo, ringAt, walkGrid,
} from '../shared/map'
import { MOB_SPAWNS } from '../shared/mobs'
import { walkable, NEIGHBOR_DX, NEIGHBOR_DY } from '../shared/pathfind'
import {
  CENTER_X, CENTER_Y, GRID_W, GRID_H, MOB_COUNT, MOB_R, PATROL_RADIUS,
} from '../shared/constants'

const MAP = BAJUN_EAST
const WANT_RING = {
  zhuyeqing: 'bamboo',
  xiaomihou: 'creek',
  hongdiao: 'ruins',
} as const

/** 从中心村八向泛洪，返回可达格集合。对角同样禁止斜穿墙角 */
function floodFromVillage(): Set<number> {
  const g = walkGrid(MAP)
  const start = cellOf(MAP.spawnX, MAP.spawnY)
  const seen = new Set<number>()
  const first = start.cy * g.w + start.cx
  const queue = [first]
  seen.add(first)
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head]
    const x = cur % g.w
    const y = (cur - x) / g.w
    for (let k = 0; k < 8; k++) {
      const nx = x + NEIGHBOR_DX[k]
      const ny = y + NEIGHBOR_DY[k]
      if (!walkable(g, nx, ny)) continue
      if (k % 2 === 1 && (!walkable(g, nx, y) || !walkable(g, x, ny))) continue
      const ni = ny * g.w + nx
      if (seen.has(ni)) continue
      seen.add(ni)
      queue.push(ni)
    }
  }
  return seen
}

describe('地图基本形状', () => {
  it('巴郡东郊 2400×2400，出生点是中心村且可通行', () => {
    expect(MAP.id).toBe('bajun_east')
    expect(MAP.width).toBe(2400)
    expect(MAP.height).toBe(2400)
    expect(MAP.spawnX).toBe(CENTER_X)
    expect(MAP.spawnY).toBe(CENTER_Y)
    expect(blocked(MAP, MAP.spawnX, MAP.spawnY, MOB_R)).toBe(false)
  })

  it('网格尺寸与常量一致', () => {
    const g = walkGrid(MAP)
    expect(g.w).toBe(GRID_W)
    expect(g.h).toBe(GRID_H)
    expect(g.cells.length).toBe(GRID_W * GRID_H)
  })

  it('walkGrid 命中缓存，同一个 MapDef 拿到同一个对象', () => {
    expect(walkGrid(MAP)).toBe(walkGrid(MAP))
  })
})

describe('硬约束 1：从中心村可达全部刷怪点，且没有孤岛', () => {
  const reach = floodFromVillage()

  it('8 个刷怪点全部可达', () => {
    for (const s of MOB_SPAWNS) {
      const c = cellOf(s.x, s.y)
      const g = walkGrid(MAP)
      expect(walkable(g, c.cx, c.cy)).toBe(true)
      expect(reach.has(c.cy * g.w + c.cx)).toBe(true)
    }
  })

  it('每一个可通行格都从中心村走得到（零孤岛）', () => {
    const g = walkGrid(MAP)
    let walkableCount = 0
    for (let i = 0; i < g.cells.length; i++) if (g.cells[i] === 1) walkableCount++
    expect(reach.size).toBe(walkableCount)
  })
})

describe('硬约束 2：巡逻圆全程可通行', () => {
  it('每个刷怪点半径 120 的巡逻圆上没有一点撞到障碍或出图', () => {
    for (const s of MOB_SPAWNS) {
      for (let i = 0; i < 720; i++) {
        const a = (i / 720) * Math.PI * 2
        const px = s.x + Math.cos(a) * PATROL_RADIUS
        const py = s.y + Math.sin(a) * PATROL_RADIUS
        expect(
          blocked(MAP, px, py, MOB_R),
          `${s.id} 的巡逻圆在 ${Math.round((a * 180) / Math.PI)}° 处被挡`,
        ).toBe(false)
      }
    }
  })
})

describe('硬约束 3：怪种与所在环对应', () => {
  it('刷怪点正好 8 个，等于 MOB_COUNT', () => {
    expect(MOB_SPAWNS).toHaveLength(MOB_COUNT)
  })

  it('竹叶青在内环、小猕猴在中环、红貂在外环', () => {
    for (const s of MOB_SPAWNS) {
      expect(ringAt(s.x, s.y), `${s.id} ${s.type}`).toBe(WANT_RING[s.type])
    }
  })

  it('ringAt 按到中心村的距离分环，与 x 无关', () => {
    expect(ringAt(CENTER_X, CENTER_Y)).toBe('bamboo')
    expect(ringAt(CENTER_X + 700, CENTER_Y)).toBe('creek')
    expect(ringAt(CENTER_X, CENTER_Y + 700)).toBe('creek')
    expect(ringAt(CENTER_X + 1200, CENTER_Y)).toBe('ruins')
  })
})

describe('pathTo', () => {
  it('空旷处视线直连，只返回一个精确落点', () => {
    const p = pathTo(MAP, CENTER_X, CENTER_Y, CENTER_X + 120, CENTER_Y + 60)
    expect(p).toEqual([{ x: CENTER_X + 120, y: CENTER_Y + 60 }])
  })

  it('起终点同格也只返回落点，不返回空数组', () => {
    const p = pathTo(MAP, CENTER_X, CENTER_Y, CENTER_X + 4, CENTER_Y + 4)
    expect(p).toHaveLength(1)
  })

  it('隔着断墙时绕行，路径每一点都可通行', () => {
    // 外环西侧断墙：x 120..160，y 1000..1400
    const p = pathTo(MAP, 90, 1200, 260, 1200)
    expect(p.length).toBeGreaterThan(1)
    for (const w of p) expect(blocked(MAP, w.x, w.y, 0)).toBe(false)
  })

  it('终点点在障碍上时退化到最近可通行处，而不是不动', () => {
    // 中心村西北角块：1040..1136 见 BAJUN_EAST
    const p = pathTo(MAP, CENTER_X, CENTER_Y, 1088, 1088)
    expect(p.length).toBeGreaterThan(0)
    const last = p[p.length - 1]
    expect(blocked(MAP, last.x, last.y, 0)).toBe(false)
  })

  it('两次调用返回逐点相同的路径（确定性）', () => {
    const a = pathTo(MAP, 300, 300, 2100, 2100)
    const b = pathTo(MAP, 300, 300, 2100, 2100)
    expect(b).toEqual(a)
    expect(a.length).toBeGreaterThan(0)
  })

  it('落点在图外时先钳进图内再寻路', () => {
    const p = pathTo(MAP, CENTER_X, CENTER_Y, 99999, -500)
    expect(p.length).toBeGreaterThan(0)
    const last = p[p.length - 1]
    expect(last.x).toBeLessThan(MAP.width)
    expect(last.y).toBeGreaterThanOrEqual(0)
  })
})

describe('clampToWalkable', () => {
  it('已在可通行处时原样返回', () => {
    expect(clampToWalkable(MAP, CENTER_X, CENTER_Y)).toEqual({ x: CENTER_X, y: CENTER_Y })
  })

  it('被推进障碍里时推到最近可通行格心', () => {
    const out = clampToWalkable(MAP, 1088, 1088)
    expect(blocked(MAP, out.x, out.y, 0)).toBe(false)
  })
})
```

- [ ] **Step 2: 跑测试确认失败**

```
npx vitest run tests/map.test.ts
```
预期：FAIL，报 `blocked` / `pathTo` / `ringAt` 等未从 `shared/map` 导出。

- [ ] **Step 3: 给 `shared/types.ts` 加 `Waypoint`**

在 `shared/types.ts` 顶部 `export type ProjKind` 之后插入（本 task 只加这一个，破坏性改动留给 Task 4）：

```ts
/** 地面平面上的一个点。路径点、移动目标、技能落点共用 */
export interface Waypoint {
  x: number
  y: number
}
```

- [ ] **Step 4: 重写 `shared/map.ts`**

整个文件替换成：

```ts
import {
  CELL, CENTER_X, CENTER_Y, GRID_H, GRID_W, MAP_H, MAP_W,
  PLAYER_R, RING_INNER, RING_MID,
} from './constants'
import {
  aStar, lineOfSight, nearestWalkable, walkable, type Cell, type Grid,
} from './pathfind'
import type { Waypoint } from './types'

export type Obstacle =
  | { shape: 'rect'; x: number; y: number; w: number; h: number }
  | { shape: 'circle'; x: number; y: number; r: number }

export interface MapDef {
  id: string
  name: string
  width: number
  height: number
  /** 出生点 = 中心村，也是圆心坐标（实体 x/y 一律是圆心） */
  spawnX: number
  spawnY: number
  obstacles: Obstacle[]
}

/**
 * 三环地貌。渲染层据此给地面与障碍挑材质。
 * 只是「离中心村多远」的查表，不参与碰撞——碰撞只认 obstacles。
 */
export type Terrain = 'bamboo' | 'creek' | 'ruins'

export function ringAt(x: number, y: number): Terrain {
  const d = Math.hypot(x - CENTER_X, y - CENTER_Y)
  if (d < RING_INNER) return 'bamboo'
  if (d < RING_MID) return 'creek'
  return 'ruins'
}

/**
 * 巴郡东郊 —— 俯视角方形谷地，中心村出生，越往外怪越强。
 *
 * 这套坐标是**实测验证过**的，满足 tests/map.test.ts 的三条硬约束：
 *   1. 从中心村泛洪可达全部 8 个刷怪点，而且可达格数 = 全部可通行格数（零孤岛）
 *   2. 每个刷怪点半径 120 的巡逻圆全程不撞障碍、不出图
 *   3. 每个刷怪点的 ringAt 与它的怪种对应
 * 量级：障碍占 585 / 5625 格（10.4%）。
 *
 * 改坐标的注意事项：
 *   - 巡逻圆恰好在离刷怪点 120 处，怪半径 18，所以**任何障碍的表面到刷怪点
 *     的距离必须 > 138**，否则约束 2 立刻挂。圆形障碍还要再加自己的半径。
 *   - 中心村是四个角块而不是四面墙，四个方向天然留出 96 px（3 格）的路口。
 *     膨胀 16 后路口仍是 3 格宽——按严格相交判定，恰好贴边算可通行。
 */
export const BAJUN_EAST: MapDef = {
  id: 'bajun_east',
  name: '巴郡东郊',
  width: MAP_W,
  height: MAP_H,
  spawnX: CENTER_X,
  spawnY: CENTER_Y,
  obstacles: [
    // ── 中心村：四个角块，四面留路口 ────────────────────────────
    { shape: 'rect', x: 1040, y: 1040, w: 96, h: 96 },
    { shape: 'rect', x: 1264, y: 1040, w: 96, h: 96 },
    { shape: 'rect', x: 1040, y: 1264, w: 96, h: 96 },
    { shape: 'rect', x: 1264, y: 1264, w: 96, h: 96 },

    // ── 内环 竹林：竹丛 ─────────────────────────────────────────
    { shape: 'circle', x: 1620, y: 1200, r: 44 },
    { shape: 'circle', x: 1127, y: 786, r: 44 },
    { shape: 'circle', x: 878, y: 1470, r: 44 },
    { shape: 'circle', x: 1529, y: 1476, r: 44 },
    { shape: 'circle', x: 985, y: 1020, r: 44 },
    { shape: 'circle', x: 1330, y: 950, r: 44 },

    // ── 中环 溪谷：溪水 ─────────────────────────────────────────
    { shape: 'rect', x: 300, y: 620, w: 300, h: 40 },
    { shape: 'rect', x: 1700, y: 700, w: 300, h: 40 },
    { shape: 'rect', x: 520, y: 1560, w: 300, h: 40 },
    { shape: 'rect', x: 1800, y: 1740, w: 300, h: 40 },
    { shape: 'rect', x: 1160, y: 300, w: 40, h: 260 },
    { shape: 'rect', x: 1400, y: 1840, w: 40, h: 260 },

    // ── 外环 古迹：断墙 ─────────────────────────────────────────
    { shape: 'rect', x: 120, y: 1000, w: 40, h: 400 },
    { shape: 'rect', x: 2240, y: 1000, w: 40, h: 400 },
    { shape: 'rect', x: 620, y: 2240, w: 400, h: 40 },
    { shape: 'rect', x: 1380, y: 120, w: 400, h: 40 },
  ],
}

export function cellOf(x: number, y: number): Cell {
  return { cx: Math.floor(x / CELL), cy: Math.floor(y / CELL) }
}

export function cellCenter(c: Cell): Waypoint {
  return { x: c.cx * CELL + CELL / 2, y: c.cy * CELL + CELL / 2 }
}

/**
 * 半径 r 的实体放在 (x, y) 会不会撞到障碍或出图。
 * 连续判定，比网格判定精细——巡逻圆那条硬约束用的是这个。
 */
export function blocked(map: MapDef, x: number, y: number, r: number): boolean {
  if (x < r || y < r || x > map.width - r || y > map.height - r) return true
  for (const o of map.obstacles) {
    if (o.shape === 'rect') {
      const nx = Math.max(o.x, Math.min(x, o.x + o.w))
      const ny = Math.max(o.y, Math.min(y, o.y + o.h))
      if ((x - nx) ** 2 + (y - ny) ** 2 < r * r) return true
      continue
    }
    if ((x - o.x) ** 2 + (y - o.y) ** 2 < (o.r + r) ** 2) return true
  }
  return false
}

/** 障碍膨胀 pad 后是否与格子严格相交。恰好贴边算不相交，路口才不会被吃掉一格 */
function hitsCell(o: Obstacle, x0: number, y0: number, pad: number): boolean {
  const x1 = x0 + CELL
  const y1 = y0 + CELL
  if (o.shape === 'rect') {
    return x0 < o.x + o.w + pad && x1 > o.x - pad
      && y0 < o.y + o.h + pad && y1 > o.y - pad
  }
  const nx = Math.max(x0, Math.min(o.x, x1))
  const ny = Math.max(y0, Math.min(o.y, y1))
  const rr = o.r + pad
  return (o.x - nx) ** 2 + (o.y - ny) ** 2 < rr * rr
}

export function bakeGrid(map: MapDef, pad: number): Grid {
  const cells = new Uint8Array(GRID_W * GRID_H).fill(1)
  for (let cy = 0; cy < GRID_H; cy++) {
    for (let cx = 0; cx < GRID_W; cx++) {
      const x0 = cx * CELL
      const y0 = cy * CELL
      for (const o of map.obstacles) {
        if (!hitsCell(o, x0, y0, pad)) continue
        cells[cy * GRID_W + cx] = 0
        break
      }
    }
  }
  return { w: GRID_W, h: GRID_H, cells }
}

// 障碍是静态的，一张图只烧一次。WeakMap 让测试里临时造的 MapDef 不泄漏。
const gridCache = new WeakMap<MapDef, Grid>()

/** 寻路用的可通行位图，按玩家半径膨胀。首次调用时烧制并缓存 */
export function walkGrid(map: MapDef): Grid {
  const hit = gridCache.get(map)
  if (hit) return hit
  const baked = bakeGrid(map, PLAYER_R)
  gridCache.set(map, baked)
  return baked
}

/** 位置落在障碍里时（只可能是被击退推进去的）推到最近可通行格心 */
export function clampToWalkable(map: MapDef, x: number, y: number): Waypoint {
  const g = walkGrid(map)
  const c = cellOf(x, y)
  if (walkable(g, c.cx, c.cy)) return { x, y }
  const n = nearestWalkable(g, c.cx, c.cy)
  return n ? cellCenter(n) : { x: map.spawnX, y: map.spawnY }
}

/**
 * 只用整数视线检查做 string-pulling：从 anchor 起，能直视的最远点之前的
 * 中间点全部省掉。省掉之后角色走直线而不是格心锯齿。
 * 整数判定，所以两端结果一致。
 */
function stringPull(g: Grid, from: Cell, pts: Waypoint[]): Waypoint[] {
  const out: Waypoint[] = []
  let anchor = from
  let i = 0
  while (i < pts.length) {
    let pick = i
    for (let k = pts.length - 1; k >= i; k--) {
      const c = cellOf(pts[k].x, pts[k].y)
      if (!lineOfSight(g, anchor.cx, anchor.cy, c.cx, c.cy)) continue
      pick = k
      break
    }
    out.push(pts[pick])
    anchor = cellOf(pts[pick].x, pts[pick].y)
    i = pick + 1
  }
  return out
}

/**
 * 世界坐标寻路。返回**不含起点**的 waypoint 序列，末点是精确落点而不是格心，
 * 这样右键点哪就停在哪。无路可走返回空数组。
 *
 * 三层短路，越前面越便宜：
 *   1. 落点在障碍上 → nearestWalkable 挑最近可通行格（LoL 点到墙上的行为）
 *   2. 视线直连 → 直接返回落点，不进 A*（实测覆盖 26.5%，主要收益是路径质量）
 *   3. 否则跑 A*，再做 string-pulling
 */
export function pathTo(
  map: MapDef, fromX: number, fromY: number, toX: number, toY: number,
): Waypoint[] {
  const g = walkGrid(map)
  // 落点来自未受信任的客户端命令，先钳进图内
  const tx = Math.max(0, Math.min(map.width - 1, toX))
  const ty = Math.max(0, Math.min(map.height - 1, toY))

  const from = cellOf(fromX, fromY)
  let to = cellOf(tx, ty)
  let goal: Waypoint = { x: tx, y: ty }

  if (!walkable(g, to.cx, to.cy)) {
    const n = nearestWalkable(g, to.cx, to.cy)
    if (!n) return []
    to = n
    goal = cellCenter(n)
  }

  // 起点在障碍里只可能是被击退推进去的：先直奔目标，由 settle 逐步推出来
  if (!walkable(g, from.cx, from.cy)) return [goal]
  if (from.cx === to.cx && from.cy === to.cy) return [goal]
  if (lineOfSight(g, from.cx, from.cy, to.cx, to.cy)) return [goal]

  const cells = aStar(g, from.cx, from.cy, to.cx, to.cy)
  if (cells.length === 0) return []
  const pts = cells.map(cellCenter)
  pts[pts.length - 1] = goal
  return stringPull(g, from, pts)
}
```

- [ ] **Step 5: 重排 `shared/mobs.ts` 的刷怪点**

把 `shared/mobs.ts:69-101`（`SpawnPoint` 到文件末尾）替换成：

```ts
export interface SpawnPoint {
  id: string
  type: MobType
  /** 巡逻圆的圆心。怪的初始位置在圆上（相位 0，即圆心正右方 PATROL_RADIUS 处） */
  x: number
  y: number
}

/**
 * 8 个固定刷新点，按同心难度铺开：内环竹叶青、中环小猕猴、外环红貂。
 * 原作里这三种怪同图共存，分环只是让新手从中心村往外走时难度递增。
 *
 * 坐标与 BAJUN_EAST.obstacles 是**一起验证过**的，三条硬约束见
 * shared/map.ts 上方注释与 tests/map.test.ts。单独挪某一个点很容易
 * 让「巡逻圆全程可通行」那条挂掉——任何障碍表面到这里的距离必须 > 138。
 * 数量必须等于 MOB_COUNT。
 */
export const MOB_SPAWNS: SpawnPoint[] = [
  // 内环 竹林（距中心 446 / 455 / 467）
  { id: 'm1', type: 'zhuyeqing', x: 780, y: 1050 },
  { id: 'm2', type: 'zhuyeqing', x: 1550, y: 910 },
  { id: 'm3', type: 'zhuyeqing', x: 1280, y: 1660 },
  // 中环 溪谷（距中心 762 / 762 / 804）
  { id: 'm4', type: 'xiaomihou', x: 500, y: 900 },
  { id: 'm5', type: 'xiaomihou', x: 1900, y: 1500 },
  { id: 'm6', type: 'xiaomihou', x: 1050, y: 1990 },
  // 外环 古迹（距中心 1098 / 1140）
  { id: 'm7', type: 'hongdiao', x: 280, y: 1800 },
  { id: 'm8', type: 'hongdiao', x: 2100, y: 500 },
]
```

同时删掉文件顶部已经用不到的 `GROUND_TOP` 常量与 `MOB_H` / `VIEW_H` 的 import：第 1 行改成 `import type { ItemId, MobType } from './types'`，并删掉 `const GROUND_TOP = VIEW_H - 80 - MOB_H` 那一行。

- [ ] **Step 6: 跑测试确认通过**

```
npx vitest run tests/map.test.ts
```
预期：PASS，全部用例通过。特别确认「零孤岛」那条——它是障碍布局没把地图切碎的唯一凭证。

- [ ] **Step 7: 确认 cutover 窗口已按预期打开**

```
npm run typecheck
```
预期：**FAIL**，报 `shared/sim.ts`、`client/render/Sprites.ts`、`client/scenes/GameScene.ts` 找不到 `platforms` / `Platform` / `terrainAt`。这是对的。若这里没报错，说明 `platforms` 没删干净。

- [ ] **Step 8: 提交**

```bash
git add shared/map.ts shared/mobs.ts shared/types.ts tests/map.test.ts
git commit -m "feat: 地图改成 2400x2400 方形谷地，同心难度

platforms/oneWay/terrainAt 全删，换成 Obstacle + walkGrid + ringAt +
pathTo。障碍与 8 个刷怪点的坐标经脚本实测：障碍占 10.4%，从中心村
可达格数等于全部可通行格数（零孤岛），巡逻圆全程可通行。

cutover 窗口从这里打开，typecheck 到客户端接线完成前一直是红的。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 4: 数据模型与判定几何

把类型层从「AABB + 布尔输入 + 朝向 ±1」换成「圆 + 命令输入 + 朝向弧度」，并把 `melee_box` 原型换成 `targeted`。cutover 窗口内，只验 `tests/combat.test.ts` 与 `tests/classes.test.ts` 两个单文件。

**Files:**
- Modify: `shared/types.ts`
- Modify: `shared/combat.ts`（整体重写）
- Modify: `shared/classes.ts`
- Test: `tests/combat.test.ts`（整体重写）
- Test: `tests/classes.test.ts`（改断言，结构保留）

**Interfaces:**
- Consumes: `Waypoint`（Task 3）、`PLAYER_R` / `MOB_R`（Task 2）
- Produces:
  ```ts
  // shared/types.ts
  export type Facing = number                    // 弧度，0 = 正右，顺时针为正；只供渲染
  export type Command =
    | { type: 'moveTo'; x: number; y: number }
    | { type: 'attackTarget'; id: string }
    | { type: 'cast'; x?: number; y?: number }
    | { type: 'stop' }
  export interface Input { seq: number; cmd: Command | null }
  export type SimAction =
    | { type: 'attack' }
    | { type: 'skill'; tx?: number; ty?: number }
    | { type: 'castDone'; tx?: number; ty?: number }
  // PlayerState 新增 moveTarget / path / targetId / castTarget，删 onGround
  // MobState 新增 patrolPhase，删 onGround / patrolMin / patrolMax
  // ProjectileState 新增 targetId

  // shared/combat.ts
  export function circlesOverlap(ax: number, ay: number, ar: number, bx: number, by: number, br: number): boolean
  export function inRange(ax: number, ay: number, ar: number, bx: number, by: number, br: number, range: number): boolean

  // shared/classes.ts
  // AttackSpec 的 melee_box 换成：{ kind: 'targeted'; range: number; dmgMul: number; stun?: number }
  export function attackRangeOf(cls: ClassId): number    // 普攻射程：targeted 取 range，projectile 取 maxRange
  ```

- [ ] **Step 1: 写失败的测试 —— `tests/combat.test.ts` 整体重写**

`meleeBoxOf` / `playerBox` / `mobBox` / `boxesOverlap` / `circleHitsBox` 全部消失，整个文件替换成：

```ts
import { describe, it, expect } from 'vitest'
import { circlesOverlap, inRange } from '../shared/combat'
import { CLASSES, attackRangeOf } from '../shared/classes'
import { MOB_R, PLAYER_R } from '../shared/constants'

describe('circlesOverlap', () => {
  it('圆心重合必然相交', () => {
    expect(circlesOverlap(0, 0, 1, 0, 0, 1)).toBe(true)
  })

  it('相离不相交', () => {
    expect(circlesOverlap(0, 0, 5, 20, 0, 5)).toBe(false)
  })

  it('恰好外切不算相交（与横版时代 boxesOverlap 的贴边规则一致）', () => {
    expect(circlesOverlap(0, 0, 5, 10, 0, 5)).toBe(false)
    expect(circlesOverlap(0, 0, 5, 9.9, 0, 5)).toBe(true)
  })

  it('两轴对称，斜向也正确', () => {
    // 圆心距 5，半径和 6 → 相交
    expect(circlesOverlap(0, 0, 3, 3, 4, 3)).toBe(true)
    // 圆心距 5，半径和 4 → 不交
    expect(circlesOverlap(0, 0, 2, 3, 4, 2)).toBe(false)
  })
})

describe('inRange', () => {
  it('圆心距小于 range 加双方半径时够得着', () => {
    expect(inRange(0, 0, PLAYER_R, 60, 0, MOB_R, 60)).toBe(true)
  })

  it('超出 range 加双方半径时打不到', () => {
    const limit = 60 + PLAYER_R + MOB_R
    expect(inRange(0, 0, PLAYER_R, limit + 1, 0, MOB_R, 60)).toBe(false)
  })

  it('半径算进射程：贴身重叠时一定打得到', () => {
    expect(inRange(0, 0, PLAYER_R, 4, 4, MOB_R, 60)).toBe(true)
  })

  it('等价于把自己的圆放大 range 再判相交', () => {
    for (const d of [10, 50, 80, 93, 94, 200]) {
      expect(inRange(0, 0, PLAYER_R, d, 0, MOB_R, 60))
        .toBe(circlesOverlap(0, 0, PLAYER_R + 60, d, 0, MOB_R))
    }
  })
})

describe('attackRangeOf', () => {
  it('近战职业取 targeted.range', () => {
    expect(attackRangeOf('jianshi')).toBe(60)
    expect(attackRangeOf('haojie')).toBe(60)
  })

  it('远程职业取 projectile.maxRange', () => {
    expect(attackRangeOf('yinyangshi')).toBe(224)
    expect(attackRangeOf('xianshushi')).toBe(208)
  })

  it('与 CLASSES 表里的字段是同一个数，没有第二份真相', () => {
    const j = CLASSES.jianshi.attack
    if (j.kind !== 'targeted') throw new Error('剑侍普攻应为 targeted')
    expect(attackRangeOf('jianshi')).toBe(j.range)
  })
})

describe('锁定制下的职业差异', () => {
  /**
   * 横版时代豪杰靠「命中盒扫得更高」区别于剑侍（height 52 vs 44）。
   * 锁定制没有命中盒，那条差异消失了——两把武器射程都是 60。
   * 现在的差异只剩数值面，这条测试把这个事实钉住，
   * 免得以后有人以为职业手感丢了是 bug。
   */
  it('剑侍与豪杰射程相同，差异落在血量、攻击力与出手速度上', () => {
    expect(attackRangeOf('haojie')).toBe(attackRangeOf('jianshi'))
    expect(CLASSES.haojie.maxHp).toBeGreaterThan(CLASSES.jianshi.maxHp)
    expect(CLASSES.haojie.atk).toBeGreaterThan(CLASSES.jianshi.atk)
    expect(CLASSES.haojie.attackCd).toBeGreaterThan(CLASSES.jianshi.attackCd)
    expect(CLASSES.haojie.speed).toBeLessThan(CLASSES.jianshi.speed)
  })
})
```

- [ ] **Step 2: 改 `tests/classes.test.ts` 的四处断言**

结构不动，只改被 `targeted` 影响的地方：

1. 第 4 行删掉 `PLAYER_W` 的 import（下面那条用它的测试整条删掉）：
   ```ts
   import { ITEMS, itemName } from '../shared/items'
   ```
   （即把 `import { PLAYER_W } from '../shared/constants'` 整行删除。）

2. 第 65 行 `expect(kinds).toContain('melee_box')` 改成：
   ```ts
   expect(kinds).toContain('targeted')
   ```

3. 「霸王斧带 2 秒昏迷」那条（第 70-74 行）改成：
   ```ts
   it('霸王斧带 2 秒昏迷', () => {
     const s = CLASSES.haojie.skill
     expect(s.kind).toBe('targeted')
     if (s.kind === 'targeted') expect(s.stun).toBe(2)
   })
   ```

4. `rangeOf` 里 `melee_box` 那一支（第 136-137 行）改成：
   ```ts
       // 锁定制：射程就是圆心距上限，不再有命中盒
       case 'targeted': return spec.range
   ```

5. 「近战盒的近边越过人物中心」那条测试（第 154-163 行）**整条删除**——没有命中盒了，近边这个概念不存在。

- [ ] **Step 3: 跑测试确认失败**

```
npx vitest run tests/combat.test.ts tests/classes.test.ts
```
预期：FAIL，`circlesOverlap` / `inRange` / `attackRangeOf` 未导出，`'targeted'` 不是合法的 kind。

- [ ] **Step 4: 改 `shared/types.ts`**

`Facing` 改类型（保留名字，减少下游改动面）：

```ts
/**
 * 朝向弧度，0 = 正右，顺时针为正（y 轴向下）。
 * 横版时代是 1 | -1。俯视角下**只供渲染**，不参与任何判定——
 * 判定一律是圆与圆、或圆心距与射程，见 shared/combat.ts。
 */
export type Facing = number
```

`Input` 换载荷，并新增 `Command`（替换原来的 `Input` 定义位置）：

```ts
/**
 * 一次操作意图。绝大多数子步没有命令，所以 Input.cmd 通常是 null。
 * 为什么不做成稀疏命令流：服务端得知道两条命令之间过了多少个子步，
 * 否则沿路径走的位移两端对不上，和解必然发散。详见 plan 的
 * 「对 spec 的三处修正」第 1 条。
 */
export type Command =
  | { type: 'moveTo'; x: number; y: number }
  | { type: 'attackTarget'; id: string }
  /** 释放技能。需要落点的技能（狂炎涌）带 x/y，其余不带 */
  | { type: 'cast'; x?: number; y?: number }
  | { type: 'stop' }

/** 一个子步的输入。seq 与子步严格 1:1，这是预测和解能收敛的前提 */
export interface Input {
  seq: number
  cmd: Command | null
}
```

`SimAction` 带上落点：

```ts
/**
 * stepPlayer 触发的动作，服务器据此结算；客户端只用来播特效。
 * tx / ty 是技能落点（只有 ground_aoe 用），没有落点时不填。
 */
export type SimAction =
  | { type: 'attack' }
  | { type: 'skill'; tx?: number; ty?: number }
  | { type: 'castDone'; tx?: number; ty?: number }
```

`PlayerState`：删 `onGround`，在 `inventory` 之后插入四个字段：

```ts
  /** 右键点地的落点；路径走完置 null。重连后靠它重建 path */
  moveTarget: Waypoint | null
  /** 剩余路径点，[0] 是当前要走向的那个。派生状态，不进快照 */
  path: Waypoint[]
  /** 锁定的普攻目标 mob id */
  targetId: string | null
  /** 蓄气中记着的技能落点，castDone 时消费 */
  castTarget: Waypoint | null
```

`MobState`：删 `onGround` / `patrolMin` / `patrolMax`，加：

```ts
  /** 巡逻相位（弧度），绕 spawnX/spawnY 走定半径圆 */
  patrolPhase: number
```

`ProjectileState`：加

```ts
  /** 追踪目标。普攻弹道必中，飞行只是表演 */
  targetId: string | null
```

`x/y` 的语义变了，在 `PlayerState` 与 `MobState` 的 `x` 字段上各加一行注释：

```ts
  /** 圆心（横版时代是 AABB 左上角） */
  x: number
```

- [ ] **Step 5: 重写 `shared/combat.ts`**

整个文件替换成：

```ts
/**
 * 俯视角判定几何。实体都是圆，坐标是圆心，所以只需要两个函数。
 *
 * 横版时代的 meleeBoxOf / playerBox / mobBox / boxesOverlap / circleHitsBox
 * 一并作废：锁定制不需要命中盒（spec 第 4.7 节），
 * 而 self_aoe / ground_aoe / ally_area 三个原型本来就是圆。
 */

/** 两个圆是否相交。恰好外切算不相交——沿用横版时代 boxesOverlap 的贴边规则 */
export function circlesOverlap(
  ax: number, ay: number, ar: number,
  bx: number, by: number, br: number,
): boolean {
  const dx = ax - bx
  const dy = ay - by
  const r = ar + br
  return dx * dx + dy * dy < r * r
}

/**
 * a 能否打到 b：圆心距小于 range 加双方半径。
 * 语义就是「把 a 的圆放大 range 之后碰不碰到 b」，所以直接复用上面那个，
 * 不重复写一遍平方比较。
 *
 * 半径算进射程是刻意的：贴身重叠时一定打得到，
 * 这是横版时代「近战盒近边越过人物中心」那条设计在圆形世界里的等价物。
 */
export function inRange(
  ax: number, ay: number, ar: number,
  bx: number, by: number, br: number,
  range: number,
): boolean {
  return circlesOverlap(ax, ay, ar + range, bx, by, br)
}
```

- [ ] **Step 6: 改 `shared/classes.ts`**

`AttackSpec` 的第一支换掉：

```ts
export type AttackSpec =
  | { kind: 'targeted'; range: number; dmgMul: number; stun?: number }
  | { kind: 'self_aoe'; radius: number; dmgMul: number; knockback: number }
  | { kind: 'projectile'; proj: ProjKind; speed: number; radius: number; dmgMul: number; maxRange: number; slow?: number }
  | { kind: 'ground_aoe'; castTime: number; range: number; radius: number; dmgMul: number }
  | { kind: 'ally_area'; radius: number; heal: number }
```

`CLASSES` 表上方那段长注释里，把「近战盒的两个自由度怎么拆」相关的段落替换成（数值表本身与 `×0.8` 那段保持不动，只改原型与字段列）：

```ts
/**
 * 攻击距离一律 = 《QQ三国》官网资料站公布的数值 × 0.8。
 * 这张表在俯视角转向中**原样保留**，只是语义从「命中盒尺寸」变成「射程半径」：
 *
 *   招式                  原型         官方   ×0.8   落在
 *   横剑击                targeted      75     60    range
 *   剑荡八荒（群攻）      self_aoe      75     60    radius
 *   斧击（开山斧）        targeted      75     60    range
 *   霸王斧                targeted      75     60    range
 *   炽炎袭                projectile   280    224    maxRange
 *   狂炎涌（群攻/蓄气）   ground_aoe   280    224    range
 *   寒冰刺                projectile   260    208    maxRange
 *   真元入体              ally_area    210    168    radius
 *
 * 官方只公布「攻击距离」，不公布群攻的作用半径，所以 ground_aoe.radius 保持 80。
 *
 * 锁定制下 targeted 没有「盒的宽高」这两个自由度了，官方 75 直接落在 range 上，
 * 一个约束一个未知数，不用再拆近边远边。代价是横版时代靠 height 52 vs 44
 * 表达的「豪杰斧头扫得更高」消失了——职业差异只剩数值面，
 * 这一点由 tests/combat.test.ts 的「锁定制下的职业差异」钉住。
 *
 * 这张表是特效的唯一数据源：client/render/Effects.ts 的几何全部现算自这里。
 * 数值与官方表的对应关系由 tests/classes.test.ts 逐条断言，别手改单边。
 */
```

三处数值改成 `targeted`：

```ts
  jianshi: {
    // ...
    attack: { kind: 'targeted', range: 60, dmgMul: 1.0 },
    skill: { kind: 'self_aoe', radius: 60, dmgMul: 1.8, knockback: 180 },
    // ...
  },
  haojie: {
    // ...
    attack: { kind: 'targeted', range: 60, dmgMul: 1.0 },
    skill: { kind: 'targeted', range: 60, dmgMul: 1.6, stun: 2 },
    // ...
  },
```

`yinyangshi` 与 `xianshushi` 两个职业的 `attack` / `skill` **一行不改**。

文件末尾追加：

```ts
/**
 * 普攻射程。锁定制下 stepPlayer 靠它判断「走到位了没有」。
 * targeted 取 range，projectile 取 maxRange——两者语义都是「圆心距上限」。
 * 不给 AttackSpec 加统一的 range 字段：那会牵动 Effects.ts 与四处测试，
 * 而这个函数已经够用。
 */
export function attackRangeOf(cls: ClassId): number {
  const a = CLASSES[cls].attack
  if (a.kind === 'targeted') return a.range
  if (a.kind === 'projectile') return a.maxRange
  return 0
}
```

- [ ] **Step 7: 跑测试确认通过**

```
npx vitest run tests/combat.test.ts tests/classes.test.ts
```
预期：PASS。特别确认 `classes.test.ts` 里那 4 条「距离 = 官方 × 0.8」仍然全过——数值一个都不该动。

- [ ] **Step 8: 提交**

```bash
git add shared/types.ts shared/combat.ts shared/classes.ts tests/combat.test.ts tests/classes.test.ts
git commit -m "feat: 圆形实体、命令输入、朝向弧度、targeted 原型

melee_box 退役换 targeted，官方 x0.8 那张数值表原样保留，
语义从命中盒尺寸变射程半径。combat.ts 只剩 circlesOverlap 与 inRange。
Facing 保留名字改成 number（弧度），只供渲染。

职业差异里「豪杰扫得更高」随命中盒一起消失，只剩数值面——
tests/combat.test.ts 新增一条把这个事实钉住。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 5: `shared/sim.ts` 重写 —— 沿路径推进取代重力

整个文件重写。`moveAndCollide`（重力、跳跃、单向平台扫掠、掉出地图拉回）全删，换成沿 waypoint 推进 + 圆形世界 + 位置钳制。`stepMob` / `stepProjectile` 也在同一个文件里，一起改完（它们共用 `settle`），但**它们的测试留给 Task 6**——本 task 只验玩家侧。

`GRAVITY` / `JUMP_VELOCITY` / `MAX_FALL_SPEED` 在这里删掉，因为最后一个用它们的地方消失了。

**Files:**
- Modify: `shared/sim.ts`（整体重写）
- Modify: `shared/constants.ts`（删三个重力常量）
- Modify: `tests/constants.test.ts`（去掉重力断言）
- Test: `tests/sim.player.test.ts`（整体重写）
- Test: `tests/sim.move.test.ts`（新建）
- Delete: `tests/sim.jump.test.ts`

**Interfaces:**
- Consumes: `pathTo` / `clampToWalkable` / `MapDef`（Task 3）；`Command` / `SimAction` / `PlayerState` / `MobState` / `ProjectileState` / `Waypoint`（Task 4）；`inRange`（Task 4）；`PLAYER_R` / `MOB_R` / `CELL` / `WAYPOINT_EPS` / `PATROL_RADIUS` / `PATROL_OMEGA` / `SLOW_FACTOR` / `KNOCKBACK_FRICTION`（Task 2）
- Produces:
  ```ts
  export interface StepCtx {
    dt: number; map: MapDef; speed: number
    attackCd: number; skillCd: number; castTime: number
    attackRange: number
    /** p.targetId 对应的怪的位置。服务端给权威值，客户端给插值后的值 */
    targetPos: Waypoint | null
  }
  export function stepPlayer(p: PlayerState, cmd: Command | null, ctx: StepCtx): SimAction[]
  export function clonePlayer(p: PlayerState): PlayerState
  export type MobAction = { type: 'attack' }
  export function stepMob(m: MobState, dt: number, map: MapDef, target: Waypoint | null): MobAction[]
  export function stepProjectile(pr: ProjectileState, dt: number, map: MapDef, targetPos: Waypoint | null): boolean
  ```

- [ ] **Step 1: 写失败的测试 —— `tests/sim.move.test.ts` 新建**

```ts
import { describe, it, expect } from 'vitest'
import { BAJUN_EAST, blocked, pathTo } from '../shared/map'
import { stepPlayer, type StepCtx } from '../shared/sim'
import { CLASSES, attackRangeOf } from '../shared/classes'
import {
  CENTER_X, CENTER_Y, PLAYER_R, SIM_DT, SLOW_FACTOR, WAYPOINT_EPS,
} from '../shared/constants'
import type { Command, PlayerState } from '../shared/types'

const MAP = BAJUN_EAST

function mkPlayer(over: Partial<PlayerState> = {}): PlayerState {
  const c = CLASSES.jianshi
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi',
    x: CENTER_X, y: CENTER_Y, vx: 0, vy: 0, facing: 0,
    hp: c.maxHp, maxHp: c.maxHp, atk: c.atk, level: 1, exp: 0, wuzhu: 0,
    hasSkill: false, inventory: [],
    moveTarget: null, path: [], targetId: null, castTarget: null,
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

/** 第一个子步喂命令，其余子步喂 null——与真实输入流一致 */
function run(p: PlayerState, ctx: StepCtx, cmd: Command | null, times: number) {
  for (let i = 0; i < times; i++) stepPlayer(p, i === 0 ? cmd : null, ctx)
}

describe('moveTo 沿路径推进', () => {
  it('走到落点并停下，误差在 WAYPOINT_EPS 内', () => {
    const p = mkPlayer()
    const to = { x: CENTER_X + 300, y: CENTER_Y + 200 }
    run(p, mkCtx(), { type: 'moveTo', ...to }, 400)
    expect(Math.hypot(p.x - to.x, p.y - to.y)).toBeLessThanOrEqual(WAYPOINT_EPS)
    expect(p.path).toHaveLength(0)
    expect(p.moveTarget).toBeNull()
    expect(p.anim).toBe('idle')
  })

  it('收到 moveTo 的那一步就算好路径，之后不再重算', () => {
    const p = mkPlayer()
    const acts = stepPlayer(p, { type: 'moveTo', x: 90, y: 1200 }, mkCtx())
    expect(acts).toEqual([])
    expect(p.path.length).toBeGreaterThan(0)
    const snapshot = p.path.map((w) => ({ ...w }))
    stepPlayer(p, null, mkCtx())
    // 只可能因为「走到了某个 waypoint」而变短，绝不该整条换掉
    expect(p.path.length).toBeLessThanOrEqual(snapshot.length)
    if (p.path.length === snapshot.length) expect(p.path).toEqual(snapshot)
  })

  it('路径与 pathTo 的输出一致 —— 模拟层不自己发明路径', () => {
    const p = mkPlayer()
    const to = { x: 300, y: 300 }
    stepPlayer(p, { type: 'moveTo', ...to }, mkCtx())
    expect(p.path).toEqual(pathTo(MAP, CENTER_X, CENTER_Y, to.x, to.y))
  })

  it('移动中朝向跟着走向变', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveTo', x: CENTER_X, y: CENTER_Y + 300 }, 5)
    // 正下方 = +90°（y 轴向下）
    expect(p.facing).toBeCloseTo(Math.PI / 2, 3)
  })

  it('vx/vy 是本步实际位移折算的速度，供快照与渲染用', () => {
    const p = mkPlayer()
    stepPlayer(p, { type: 'moveTo', x: CENTER_X + 500, y: CENTER_Y }, mkCtx())
    expect(p.vx).toBeCloseTo(CLASSES.jianshi.speed, 3)
    expect(p.vy).toBeCloseTo(0, 6)
  })
})

describe('改道与停手', () => {
  it('中途换 moveTo 立刻改路径', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveTo', x: CENTER_X + 400, y: CENTER_Y }, 10)
    const before = p.x
    stepPlayer(p, { type: 'moveTo', x: CENTER_X - 400, y: CENTER_Y }, mkCtx())
    run(p, mkCtx(), null, 20)
    expect(p.x).toBeLessThan(before)
  })

  it('stop 清空路径、目标与移动落点', () => {
    const p = mkPlayer({ targetId: 'm1' })
    run(p, mkCtx(), { type: 'moveTo', x: CENTER_X + 400, y: CENTER_Y }, 5)
    expect(p.path.length).toBeGreaterThan(0)
    stepPlayer(p, { type: 'stop' }, mkCtx())
    expect(p.path).toEqual([])
    expect(p.moveTarget).toBeNull()
    expect(p.targetId).toBeNull()
  })

  it('attackTarget 会顶掉正在走的 moveTo', () => {
    const p = mkPlayer()
    run(p, mkCtx(), { type: 'moveTo', x: CENTER_X + 400, y: CENTER_Y }, 3)
    stepPlayer(p, { type: 'attackTarget', id: 'm1' }, mkCtx())
    expect(p.targetId).toBe('m1')
    expect(p.moveTarget).toBeNull()
    expect(p.path).toEqual([])
  })
})

describe('减速与昏迷', () => {
  it('减速时一个子步的位移正好减半', () => {
    const fast = mkPlayer()
    const slow = mkPlayer({ slow: 1 })
    const cmd: Command = { type: 'moveTo', x: CENTER_X + 600, y: CENTER_Y }
    stepPlayer(fast, cmd, mkCtx())
    stepPlayer(slow, cmd, mkCtx())
    expect(slow.x - CENTER_X).toBeCloseTo((fast.x - CENTER_X) * SLOW_FACTOR, 6)
  })

  it('昏迷时既不接命令也不移动', () => {
    const p = mkPlayer({ stun: 1 })
    const x0 = p.x
    run(p, mkCtx(), { type: 'moveTo', x: CENTER_X + 400, y: CENTER_Y }, 10)
    expect(p.x).toBe(x0)
    expect(p.path).toEqual([])
  })
})

describe('障碍与边界', () => {
  it('隔着断墙点过去，最终能到，全程不穿墙', () => {
    // 外环西侧断墙：x 120..160，y 1000..1400
    const p = mkPlayer({ x: 90, y: 1200 })
    run(p, mkCtx(), { type: 'moveTo', x: 260, y: 1200 }, 600)
    expect(p.x).toBeGreaterThan(200)
    expect(blocked(MAP, p.x, p.y, 0)).toBe(false)
  })

  it('沿路径走的每一步都不会踩进障碍', () => {
    const p = mkPlayer({ x: 300, y: 300 })
    const ctx = mkCtx()
    stepPlayer(p, { type: 'moveTo', x: 2100, y: 2100 }, ctx)
    for (let i = 0; i < 900; i++) {
      stepPlayer(p, null, ctx)
      expect(blocked(MAP, p.x, p.y, 0)).toBe(false)
    }
  })

  it('位置被塞进障碍里时下一步被推回可通行处', () => {
    // 中心村西北角块内部
    const p = mkPlayer({ x: 1088, y: 1088 })
    stepPlayer(p, null, mkCtx())
    expect(blocked(MAP, p.x, p.y, 0)).toBe(false)
  })

  it('不会走出地图，位置始终留出一个半径', () => {
    const p = mkPlayer({ x: 60, y: 60 })
    run(p, mkCtx(), { type: 'moveTo', x: -9999, y: -9999 }, 300)
    expect(p.x).toBeGreaterThanOrEqual(PLAYER_R)
    expect(p.y).toBeGreaterThanOrEqual(PLAYER_R)
    expect(p.x).toBeLessThanOrEqual(MAP.width - PLAYER_R)
    expect(p.y).toBeLessThanOrEqual(MAP.height - PLAYER_R)
  })
})
```

- [ ] **Step 2: 写失败的测试 —— `tests/sim.player.test.ts` 整体重写**

```ts
import { describe, it, expect } from 'vitest'
import { BAJUN_EAST } from '../shared/map'
import { clonePlayer, stepPlayer, type StepCtx } from '../shared/sim'
import { CLASSES, attackRangeOf, castTimeOf } from '../shared/classes'
import {
  CENTER_X, CENTER_Y, MOB_R, PLAYER_R, PLAYER_RESPAWN_S, SIM_DT,
} from '../shared/constants'
import type { ClassId, Command, PlayerState } from '../shared/types'

function mkPlayer(cls: ClassId = 'jianshi', over: Partial<PlayerState> = {}): PlayerState {
  const c = CLASSES[cls]
  return {
    id: 'p1', nickname: '甲', cls,
    x: CENTER_X, y: CENTER_Y, vx: 0, vy: 0, facing: 0,
    hp: c.maxHp, maxHp: c.maxHp, atk: c.atk, level: 1, exp: 0, wuzhu: 0,
    hasSkill: false, inventory: [],
    moveTarget: null, path: [], targetId: null, castTarget: null,
    attackCd: 0, skillCd: 0, stun: 0, slow: 0, castRemain: 0,
    respawn: 0, dead: false, anim: 'idle',
    ...over,
  }
}

function mkCtx(cls: ClassId = 'jianshi', over: Partial<StepCtx> = {}): StepCtx {
  const c = CLASSES[cls]
  return {
    dt: SIM_DT, map: BAJUN_EAST, speed: c.speed,
    attackCd: c.attackCd, skillCd: c.skillCd,
    castTime: castTimeOf(cls), attackRange: attackRangeOf(cls),
    targetPos: null,
    ...over,
  }
}

function run(p: PlayerState, ctx: StepCtx, cmd: Command | null, times = 1) {
  const out = []
  for (let i = 0; i < times; i++) out.push(...stepPlayer(p, i === 0 ? cmd : null, ctx))
  return out
}

describe('定时器', () => {
  it('按 dt 递减且不会变负', () => {
    const p = mkPlayer('jianshi', { stun: SIM_DT * 1.5, slow: SIM_DT * 0.5 })
    run(p, mkCtx(), null, 3)
    expect(p.stun).toBe(0)
    expect(p.slow).toBe(0)
  })
})

describe('死亡与复活', () => {
  it('死亡时不响应任何命令，且清空路径与锁定', () => {
    const p = mkPlayer('jianshi', {
      dead: true, respawn: PLAYER_RESPAWN_S,
      targetId: 'm1', path: [{ x: 1, y: 1 }], moveTarget: { x: 1, y: 1 },
    })
    const x0 = p.x
    expect(run(p, mkCtx(), { type: 'moveTo', x: 500, y: 500 }, 6)).toEqual([])
    expect(p.x).toBe(x0)
    expect(p.path).toEqual([])
    expect(p.targetId).toBeNull()
    expect(p.moveTarget).toBeNull()
    expect(p.respawn).toBeLessThan(PLAYER_RESPAWN_S)
  })

  it('倒计时走完在中心村满血复活', () => {
    const p = mkPlayer('jianshi', {
      x: 300, y: 300, hp: 0, dead: true, respawn: PLAYER_RESPAWN_S,
    })
    run(p, mkCtx(), null, Math.ceil(PLAYER_RESPAWN_S / SIM_DT) + 2)
    expect(p.dead).toBe(false)
    expect(p.hp).toBe(p.maxHp)
    expect(p.x).toBe(CENTER_X)
    expect(p.y).toBe(CENTER_Y)
  })
})

describe('普攻：锁定目标 + 射程判定', () => {
  const range = attackRangeOf('jianshi')

  it('目标进射程且 CD 为 0 时出手，并进入 CD', () => {
    const p = mkPlayer('jianshi', { targetId: 'm1' })
    const targetPos = { x: CENTER_X + range, y: CENTER_Y }
    const acts = run(p, mkCtx('jianshi', { targetPos }), null)
    expect(acts).toEqual([{ type: 'attack' }])
    expect(p.attackCd).toBeCloseTo(CLASSES.jianshi.attackCd, 6)
    expect(p.anim).toBe('attack')
  })

  it('出手时朝向转向目标', () => {
    const p = mkPlayer('jianshi', { targetId: 'm1' })
    const targetPos = { x: CENTER_X, y: CENTER_Y - range }
    run(p, mkCtx('jianshi', { targetPos }), null)
    expect(p.facing).toBeCloseTo(-Math.PI / 2, 3)
  })

  it('CD 未走完不会连击', () => {
    const p = mkPlayer('jianshi', { targetId: 'm1' })
    const ctx = mkCtx('jianshi', { targetPos: { x: CENTER_X + range, y: CENTER_Y } })
    run(p, ctx, null)
    expect(run(p, ctx, null, 2)).toEqual([])
  })

  it('目标超出射程时不出手，改为朝它走', () => {
    const p = mkPlayer('jianshi', { targetId: 'm1' })
    const far = { x: CENTER_X + 600, y: CENTER_Y }
    const acts = run(p, mkCtx('jianshi', { targetPos: far }), null)
    expect(acts).toEqual([])
    expect(p.path.length).toBeGreaterThan(0)
    expect(p.anim).toBe('run')
  })

  it('追到射程内就停下改为出手', () => {
    const p = mkPlayer('jianshi', { targetId: 'm1' })
    const target = { x: CENTER_X + 500, y: CENTER_Y }
    const ctx = mkCtx('jianshi', { targetPos: target })
    let attacked = 0
    for (let i = 0; i < 400; i++) attacked += stepPlayer(p, null, ctx).length
    expect(attacked).toBeGreaterThan(0)
    expect(p.path).toEqual([])
    expect(Math.hypot(target.x - p.x, target.y - p.y))
      .toBeLessThanOrEqual(range + PLAYER_R + MOB_R + 1)
  })

  it('没有锁定目标时永远不出手', () => {
    const p = mkPlayer('jianshi', { targetId: null })
    expect(run(p, mkCtx('jianshi', { targetPos: { x: CENTER_X + 10, y: CENTER_Y } }), null, 20))
      .toEqual([])
  })

  it('targetPos 为 null（目标死了或不在视野）时不出手也不追', () => {
    const p = mkPlayer('jianshi', { targetId: 'm1' })
    expect(run(p, mkCtx('jianshi', { targetPos: null }), null, 10)).toEqual([])
    expect(p.path).toEqual([])
  })
})

describe('技能', () => {
  it('未学会时 cast 无效', () => {
    const p = mkPlayer('jianshi', { hasSkill: false })
    expect(run(p, mkCtx(), { type: 'cast' })).toEqual([])
    expect(p.skillCd).toBe(0)
  })

  it('无蓄气的技能立刻产生 skill 动作并进 CD', () => {
    const p = mkPlayer('jianshi', { hasSkill: true })
    expect(run(p, mkCtx(), { type: 'cast' })).toEqual([{ type: 'skill', tx: undefined, ty: undefined }])
    expect(p.skillCd).toBeCloseTo(CLASSES.jianshi.skillCd, 6)
  })

  it('CD 未走完再 cast 无效', () => {
    const p = mkPlayer('jianshi', { hasSkill: true })
    run(p, mkCtx(), { type: 'cast' })
    expect(run(p, mkCtx(), { type: 'cast' })).toEqual([])
  })

  it('有蓄气的技能：蓄气中不动不出招，走完产生 castDone 并带上落点', () => {
    const p = mkPlayer('yinyangshi', { hasSkill: true })
    const ctx = mkCtx('yinyangshi')
    const landing = { x: CENTER_X + 150, y: CENTER_Y + 40 }
    expect(run(p, ctx, { type: 'cast', ...landing })).toEqual([])
    expect(p.castRemain).toBeGreaterThan(0)
    expect(p.anim).toBe('cast')
    expect(p.castTarget).toEqual(landing)

    const x0 = p.x
    const steps = Math.ceil(ctx.castTime / SIM_DT) + 1
    const acts = run(p, ctx, null, steps)
    expect(p.x).toBe(x0)
    expect(acts).toEqual([{ type: 'castDone', tx: landing.x, ty: landing.y }])
    expect(p.castTarget).toBeNull()
  })

  it('带落点的 cast 会把朝向转向落点', () => {
    const p = mkPlayer('yinyangshi', { hasSkill: true })
    run(p, mkCtx('yinyangshi'), { type: 'cast', x: CENTER_X - 100, y: CENTER_Y })
    expect(Math.abs(p.facing)).toBeCloseTo(Math.PI, 3)
  })
})

describe('clonePlayer', () => {
  it('深拷贝背包、路径与两个落点 —— 和解的重放依赖这一点', () => {
    const p = mkPlayer('jianshi', {
      inventory: [{ itemId: 'wuzhu', count: 5 }],
      path: [{ x: 10, y: 20 }, { x: 30, y: 40 }],
      moveTarget: { x: 30, y: 40 },
      castTarget: { x: 7, y: 8 },
    })
    const c = clonePlayer(p)
    c.inventory[0].count = 99
    c.path[0].x = -1
    c.path.pop()
    c.moveTarget!.x = -1
    c.castTarget!.y = -1

    expect(p.inventory[0].count).toBe(5)
    expect(p.path).toEqual([{ x: 10, y: 20 }, { x: 30, y: 40 }])
    expect(p.moveTarget).toEqual({ x: 30, y: 40 })
    expect(p.castTarget).toEqual({ x: 7, y: 8 })
  })

  it('moveTarget / castTarget 为 null 时照样能拷', () => {
    const c = clonePlayer(mkPlayer())
    expect(c.moveTarget).toBeNull()
    expect(c.castTarget).toBeNull()
  })
})
```

- [ ] **Step 3: 跑测试确认失败**

```
npx vitest run tests/sim.move.test.ts tests/sim.player.test.ts
```
预期：FAIL，`StepCtx` 未导出、`stepPlayer` 签名不匹配。

- [ ] **Step 4: 重写 `shared/sim.ts`**

整个文件替换成：

```ts
import {
  CELL, KNOCKBACK_FRICTION, MOB_R, PATROL_OMEGA, PATROL_RADIUS,
  PLAYER_R, SLOW_FACTOR, WAYPOINT_EPS,
} from './constants'
import { clampToWalkable, pathTo, type MapDef } from './map'
import { inRange } from './combat'
import { MOBS } from './mobs'
import type {
  Command, MobState, PlayerState, ProjectileState, SimAction, Waypoint,
} from './types'

/** 秒计定时器递减，不会变负 */
function tickDown(v: number, dt: number): number {
  return v > dt ? v - dt : 0
}

/**
 * stepPlayer 的一次调用需要的全部外部信息。
 * 打包成对象而不是 10 个位置参数——横版时代 8 个已经难读了。
 */
export interface StepCtx {
  dt: number
  map: MapDef
  speed: number
  attackCd: number
  skillCd: number
  castTime: number
  attackRange: number
  /**
   * p.targetId 对应的怪的位置。服务端给权威值，客户端给插值后的值。
   * 与 stepMob 收 target 是同一个套路。两端差一个 INTERP_DELAY_MS 的怪位移
   * （最快的红貂 110 px/s × 0.1s ≈ 11 px），只在追击途中存在，
   * 一进射程就停下、误差归零。射程边界上可能出现一帧本地闪了服务端没结算的
   * 特效，那是表现层的事，伤害始终以服务端为准。
   */
  targetPos: Waypoint | null
}

/** 钳进地图内，并把落在障碍里的位置推到最近可通行处 */
function settle(e: { x: number; y: number }, r: number, map: MapDef): void {
  e.x = Math.max(r, Math.min(map.width - r, e.x))
  e.y = Math.max(r, Math.min(map.height - r, e.y))
  const c = clampToWalkable(map, e.x, e.y)
  e.x = c.x
  e.y = c.y
}

/** 应用一条命令。返回本步立刻触发的动作（只有无蓄气技能会有） */
function applyCommand(p: PlayerState, cmd: Command, ctx: StepCtx): SimAction[] {
  switch (cmd.type) {
    case 'moveTo':
      p.targetId = null
      p.moveTarget = { x: cmd.x, y: cmd.y }
      p.path = pathTo(ctx.map, p.x, p.y, cmd.x, cmd.y)
      return []

    case 'attackTarget':
      p.targetId = cmd.id
      p.moveTarget = null
      p.path = []
      return []

    case 'stop':
      p.targetId = null
      p.moveTarget = null
      p.path = []
      return []

    case 'cast': {
      if (!p.hasSkill || p.skillCd > 0) return []
      p.skillCd = ctx.skillCd
      const landing = cmd.x !== undefined && cmd.y !== undefined
        ? { x: cmd.x, y: cmd.y }
        : null
      if (landing) p.facing = Math.atan2(landing.y - p.y, landing.x - p.x)
      if (ctx.castTime > 0) {
        p.castTarget = landing
        p.castRemain = ctx.castTime
        p.anim = 'cast'
        return []
      }
      p.anim = 'attack'
      return [{ type: 'skill', tx: landing?.x, ty: landing?.y }]
    }
  }
}

/**
 * 沿 path 推进一个子步。一个子步内可能跨过多个 waypoint，
 * 所以用 budget 循环而不是「只朝 path[0] 走一步」——
 * 否则 string-pulling 之后相邻 waypoint 很近时会卡住不动。
 */
function advance(p: PlayerState, ctx: StepCtx): void {
  const x0 = p.x
  const y0 = p.y
  let budget = ctx.speed * (p.slow > 0 ? SLOW_FACTOR : 1) * ctx.dt

  while (budget > 0 && p.path.length > 0) {
    const wp = p.path[0]
    const dx = wp.x - p.x
    const dy = wp.y - p.y
    const d = Math.hypot(dx, dy)
    if (d <= WAYPOINT_EPS || d <= budget) {
      p.x = wp.x
      p.y = wp.y
      p.path.shift()
      budget -= d
      continue
    }
    p.x += (dx / d) * budget
    p.y += (dy / d) * budget
    budget = 0
  }

  if (p.path.length === 0) p.moveTarget = null
  settle(p, PLAYER_R, ctx.map)
  if (p.x !== x0 || p.y !== y0) p.facing = Math.atan2(p.y - y0, p.x - x0)
  // vx/vy 对玩家是**派生量**，只进快照给渲染用；玩家不受击退，
  // 所以不需要像怪那样把它当输入。
  p.vx = (p.x - x0) / ctx.dt
  p.vy = (p.y - y0) / ctx.dt
}

/**
 * 玩家一个模拟子步。服务器与客户端调用同一份实现。
 * 纯函数：只读取参数、只改 p，不碰随机与时钟。
 *
 * A* 只在收到 moveTo（或追击重定向）那一步跑一次，路径存进 p.path，
 * 之后每子步只是沿 waypoint 推进——所以和解重放时从同一位置算出同一条路，
 * 纠偏距离仍恒为 0。
 */
export function stepPlayer(
  p: PlayerState, cmd: Command | null, ctx: StepCtx,
): SimAction[] {
  const actions: SimAction[] = []

  p.attackCd = tickDown(p.attackCd, ctx.dt)
  p.skillCd = tickDown(p.skillCd, ctx.dt)
  p.stun = tickDown(p.stun, ctx.dt)
  p.slow = tickDown(p.slow, ctx.dt)

  if (p.dead) {
    p.respawn = tickDown(p.respawn, ctx.dt)
    p.vx = 0
    p.vy = 0
    p.path = []
    p.moveTarget = null
    p.targetId = null
    p.castTarget = null
    if (p.respawn === 0) {
      // 复活：回中心村满血。不掉经验、不掉五铢、不掉背包（spec 第 8 节）
      p.dead = false
      p.hp = p.maxHp
      p.x = ctx.map.spawnX
      p.y = ctx.map.spawnY
      p.anim = 'idle'
    } else {
      p.anim = 'dead'
    }
    return actions
  }

  // 蓄气中：不可移动、不可再出招，走完产生 castDone
  if (p.castRemain > 0) {
    const before = p.castRemain
    p.castRemain = tickDown(p.castRemain, ctx.dt)
    p.vx = 0
    p.vy = 0
    p.anim = 'cast'
    if (before > 0 && p.castRemain === 0) {
      actions.push({ type: 'castDone', tx: p.castTarget?.x, ty: p.castTarget?.y })
      p.castTarget = null
    }
    return actions
  }

  const canAct = p.stun === 0
  if (cmd && canAct) actions.push(...applyCommand(p, cmd, ctx))

  // 追击：目标超出射程就朝它走。目标挪出一格才重算路径——
  // 每子步重算等于每秒 60 次 A*，白烧 CPU 而且路径会抖。
  if (canAct && p.targetId && ctx.targetPos) {
    const reach = ctx.attackRange + PLAYER_R + MOB_R
    const far = Math.hypot(ctx.targetPos.x - p.x, ctx.targetPos.y - p.y) > reach
    if (far) {
      const stale = !p.moveTarget
        || Math.hypot(p.moveTarget.x - ctx.targetPos.x, p.moveTarget.y - ctx.targetPos.y) > CELL
      if (stale) {
        p.moveTarget = { x: ctx.targetPos.x, y: ctx.targetPos.y }
        p.path = pathTo(ctx.map, p.x, p.y, ctx.targetPos.x, ctx.targetPos.y)
      }
    } else {
      p.path = []
      p.moveTarget = null
    }
  }

  if (canAct) {
    advance(p, ctx)
  } else {
    p.vx = 0
    p.vy = 0
  }

  // 普攻：锁定目标进射程即出手，必中，没有几何判定
  if (
    canAct && p.targetId && ctx.targetPos && p.attackCd === 0
    && inRange(p.x, p.y, PLAYER_R, ctx.targetPos.x, ctx.targetPos.y, MOB_R, ctx.attackRange)
  ) {
    p.attackCd = ctx.attackCd
    p.facing = Math.atan2(ctx.targetPos.y - p.y, ctx.targetPos.x - p.x)
    p.anim = 'attack'
    actions.push({ type: 'attack' })
  }

  // 本步出过招的话 anim 已经由出招分支设好，别覆盖
  if (actions.length === 0) {
    if (p.path.length > 0) p.anim = 'run'
    else if (p.attackCd === 0) p.anim = 'idle'
  }

  return actions
}

export function clonePlayer(p: PlayerState): PlayerState {
  // path / moveTarget / castTarget 必须深拷贝：和解会把 clone 当新基准再重放一遍，
  // 浅拷贝会让重放里的 path.shift() 改到原件上，纠偏距离就不再是 0。
  return {
    ...p,
    inventory: p.inventory.map((s) => ({ ...s })),
    path: p.path.map((w) => ({ ...w })),
    moveTarget: p.moveTarget ? { ...p.moveTarget } : null,
    castTarget: p.castTarget ? { ...p.castTarget } : null,
  }
}

export type MobAction = { type: 'attack' }

/**
 * 怪物一个模拟子步。极简 AI：
 * 绕出生点走定半径圆 → 玩家进 senseRange 就直线追 → 进 attackRange 就按 CD 出手。
 * 与 stepPlayer 一样是纯函数，不碰随机与时钟。
 *
 * 追击刻意不寻路（spec 第 4.8 节）：怪直接朝玩家走，撞障碍就被 settle 卡住。
 * 代价是玩家可以隔着断墙风筝怪，这是明知并接受的。
 */
export function stepMob(
  m: MobState, dt: number, map: MapDef, target: Waypoint | null,
): MobAction[] {
  const actions: MobAction[] = []
  const cfg = MOBS[m.type]

  m.attackCd = tickDown(m.attackCd, dt)
  m.stun = tickDown(m.stun, dt)
  m.slow = tickDown(m.slow, dt)

  if (m.dead) {
    m.respawn = tickDown(m.respawn, dt)
    m.vx = 0
    m.vy = 0
    m.anim = 'dead'
    if (m.respawn === 0) {
      m.dead = false
      m.hp = m.maxHp
      m.patrolPhase = 0
      // 相位 0 在圆心正右方，与 newMob 的初始位置一致
      m.x = m.spawnX + PATROL_RADIUS
      m.y = m.spawnY
      m.facing = 0
      m.lastHitBy = null
      m.anim = 'idle'
    }
    return actions
  }

  const slowK = m.slow > 0 ? SLOW_FACTOR : 1

  if (m.stun > 0) {
    // 硬直期间 AI 不接管速度：击退是靠 vx/vy 推的，衰减而不清零
    m.x += m.vx * dt
    m.y += m.vy * dt
    m.vx *= KNOCKBACK_FRICTION
    m.vy *= KNOCKBACK_FRICTION
    if (Math.hypot(m.vx, m.vy) < 5) {
      m.vx = 0
      m.vy = 0
    }
    settle(m, MOB_R, map)
    return actions
  }

  const dist = target ? Math.hypot(target.x - m.x, target.y - m.y) : Infinity

  if (target && dist <= cfg.senseRange) {
    if (dist <= cfg.attackRange + MOB_R + PLAYER_R) {
      m.vx = 0
      m.vy = 0
      m.facing = Math.atan2(target.y - m.y, target.x - m.x)
      m.anim = 'idle'
      if (m.attackCd === 0) {
        m.attackCd = cfg.attackCd
        m.anim = 'attack'
        actions.push({ type: 'attack' })
      }
    } else {
      const ux = (target.x - m.x) / dist
      const uy = (target.y - m.y) / dist
      const speed = cfg.speed * slowK
      m.vx = ux * speed
      m.vy = uy * speed
      m.x += ux * speed * dt
      m.y += uy * speed * dt
      m.facing = Math.atan2(uy, ux)
      m.anim = 'run'
    }
  } else {
    // 巡逻：相位匀速推进，位置朝相位对应的圆上点走（而不是直接赋值）——
    // 直接赋值会让「刚丢掉目标」的那一步瞬移回圆上。
    // 切向速度 PATROL_OMEGA × PATROL_RADIUS = 48 px/s 低于最慢的怪 60，所以追得上。
    const x0 = m.x
    const y0 = m.y
    m.patrolPhase += PATROL_OMEGA * slowK * dt
    const tx = m.spawnX + Math.cos(m.patrolPhase) * PATROL_RADIUS
    const ty = m.spawnY + Math.sin(m.patrolPhase) * PATROL_RADIUS
    const d = Math.hypot(tx - m.x, ty - m.y)
    const step = cfg.speed * slowK * dt
    if (d <= step || d === 0) {
      m.x = tx
      m.y = ty
    } else {
      m.x += ((tx - m.x) / d) * step
      m.y += ((ty - m.y) / d) * step
    }
    if (m.x !== x0 || m.y !== y0) m.facing = Math.atan2(m.y - y0, m.x - x0)
    m.vx = (m.x - x0) / dt
    m.vy = (m.y - y0) / dt
    m.anim = 'run'
  }

  settle(m, MOB_R, map)
  return actions
}

/**
 * 弹丸一个子步。返回 false 表示应销毁（超程或出界）。
 * 追踪目标：每步把速度方向重新指向目标，速率不变。
 * 命中判定不在这里做——那需要读房间里的怪，属于服务端职责。
 * 障碍不拦弹丸：普攻锁定必中，被墙挡下会与「必中」自相矛盾（spec 第 4.7 节）。
 */
export function stepProjectile(
  pr: ProjectileState, dt: number, map: MapDef, targetPos: Waypoint | null,
): boolean {
  const speed = Math.hypot(pr.vx, pr.vy)
  if (targetPos && speed > 0) {
    const dx = targetPos.x - pr.x
    const dy = targetPos.y - pr.y
    const d = Math.hypot(dx, dy)
    if (d > 0.001) {
      pr.vx = (dx / d) * speed
      pr.vy = (dy / d) * speed
    }
  }
  pr.x += pr.vx * dt
  pr.y += pr.vy * dt
  pr.traveled += Math.hypot(pr.vx * dt, pr.vy * dt)
  if (pr.traveled >= pr.maxRange) return false
  if (pr.x < 0 || pr.x > map.width || pr.y < 0 || pr.y > map.height) return false
  return true
}
```

- [ ] **Step 5: 删掉重力常量与它的测试**

`shared/constants.ts`：删掉「物理」一节里 `GRAVITY`、`JUMP_VELOCITY`、`MAX_FALL_SPEED` 三个 export 以及它们上方那段跳跃高度推导注释（`PLAYER_W` / `PLAYER_H` / `MOB_W` / `MOB_H` 留着，改成渲染尺寸），并把小节标题从 `// 物理` 改成：

```ts
// 渲染尺寸（碰撞用 PLAYER_R / MOB_R，见下方「圆形实体」）
```

`tests/constants.test.ts`：
1. import 里删掉 `GRAVITY, JUMP_VELOCITY`
2. 删掉「重力向下为正，跳跃初速向上为负」整条 `it`
3. 「玩家碰撞盒是 32x48」改名，因为它现在是渲染尺寸：
   ```ts
   it('玩家渲染尺寸是 32x48', () => {
     expect(PLAYER_W).toBe(32)
     expect(PLAYER_H).toBe(48)
   })
   ```

- [ ] **Step 6: 删掉跳跃测试**

```bash
git rm tests/sim.jump.test.ts
```
453 行的跳跃可达性 BFS 与积分仿真随重力一起作废。地图可达性由 `tests/map.test.ts` 的泛洪接手。

- [ ] **Step 7: 跑测试确认通过**

```
npx vitest run tests/sim.move.test.ts tests/sim.player.test.ts tests/constants.test.ts
```
预期：PASS。

- [ ] **Step 8: 提交**

```bash
git add shared/sim.ts shared/constants.ts tests/sim.move.test.ts tests/sim.player.test.ts tests/constants.test.ts
git commit -m "feat: sim.ts 重写，沿路径推进取代重力与跳跃

moveAndCollide 全删。A* 只在收到 moveTo 那一步跑一次，路径存 PlayerState，
之后每子步沿 waypoint 推进——所以 stepPlayer 仍是纯函数，
和解重放算出同一条路，纠偏距离仍恒为 0。

普攻改锁定必中，靠 StepCtx.targetPos 判射程（与 stepMob 收 target 同一套路）。
怪巡逻改绕出生点走定半径圆，走过去而不是瞬移回圆上。
GRAVITY/JUMP_VELOCITY/MAX_FALL_SPEED 与 453 行 sim.jump.test.ts 一并删除。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 6: 怪物与弹丸的运行时

`newMob` 补新字段，并把怪的初始位置放到巡逻圆上（相位 0 = 圆心正右方 `PATROL_RADIUS` 处）。`spawnX/spawnY` 从「初始位置」变成「巡逻圆心」，这个语义变化必须和 `newMob` 一起改，否则怪出生就在圆心而第一步瞬移到圆上。

**Files:**
- Modify: `server/spawner.ts:5-30`（`newMob`）
- Test: `tests/sim.mob.test.ts`（配置那几条保留，巡逻与追击重写，新增弹丸）

**Interfaces:**
- Consumes: `stepMob` / `stepProjectile`（Task 5）、`SpawnPoint` / `MOB_SPAWNS`（Task 3）、`PATROL_RADIUS`（Task 2）
- Produces: `newMob(sp: SpawnPoint): MobState`（签名不变，字段变）

- [ ] **Step 1: 写失败的测试**

`tests/sim.mob.test.ts`：**保留** `describe('怪物配置')` 整块（`MOBS` 数值、掉落表、秘籍覆盖那四条一个字不改），把 `import` 与其余两个 describe 替换成：

```ts
import { describe, it, expect } from 'vitest'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { stepMob, stepProjectile } from '../shared/sim'
import { BAJUN_EAST, blocked } from '../shared/map'
import {
  MOB_COUNT, MOB_R, MOB_RESPAWN_S, PATROL_RADIUS, SIM_DT, SLOW_FACTOR,
} from '../shared/constants'
import { newMob } from '../server/spawner'
import type { MobState, ProjectileState, Waypoint } from '../shared/types'

const MAP = BAJUN_EAST

function mk(type: MobState['type'] = 'zhuyeqing', over: Partial<MobState> = {}): MobState {
  const sp = MOB_SPAWNS.find((s) => s.type === type)!
  return { ...newMob(sp), ...over }
}

function run(m: MobState, target: Waypoint | null, steps: number) {
  const acts = []
  for (let i = 0; i < steps; i++) acts.push(...stepMob(m, SIM_DT, MAP, target))
  return acts
}
```

（`describe('怪物配置')` 里的「刷新点正好 8 个」那条保留，`MOB_COUNT` 的 import 因此仍要留着。）

然后追加：

```ts
describe('newMob 初始状态', () => {
  it('出生在巡逻圆上（相位 0 = 圆心正右方），spawnX/Y 是圆心', () => {
    for (const sp of MOB_SPAWNS) {
      const m = newMob(sp)
      expect(m.spawnX).toBe(sp.x)
      expect(m.spawnY).toBe(sp.y)
      expect(m.patrolPhase).toBe(0)
      expect(m.x).toBe(sp.x + PATROL_RADIUS)
      expect(m.y).toBe(sp.y)
      expect(Math.hypot(m.x - m.spawnX, m.y - m.spawnY)).toBeCloseTo(PATROL_RADIUS, 6)
    }
  })

  it('八个怪的出生点都不在障碍里', () => {
    for (const sp of MOB_SPAWNS) {
      const m = newMob(sp)
      expect(blocked(MAP, m.x, m.y, MOB_R)).toBe(false)
    }
  })
})

describe('stepMob 巡逻', () => {
  it('无目标时始终贴着巡逻圆走，半径不漂移', () => {
    const m = mk('zhuyeqing')
    for (let i = 0; i < 3000; i++) {
      stepMob(m, SIM_DT, MAP, null)
      const r = Math.hypot(m.x - m.spawnX, m.y - m.spawnY)
      expect(Math.abs(r - PATROL_RADIUS)).toBeLessThan(2)
    }
  })

  it('第一个子步不瞬移 —— 出生位置本来就在圆上', () => {
    const m = mk('zhuyeqing')
    const x0 = m.x
    const y0 = m.y
    stepMob(m, SIM_DT, MAP, null)
    expect(Math.hypot(m.x - x0, m.y - y0)).toBeLessThan(MOBS.zhuyeqing.speed * SIM_DT + 0.001)
  })

  it('丢掉目标后走回巡逻圆而不是瞬移过去', () => {
    const m = mk('hongdiao')
    // 先把它拉到圆外
    run(m, { x: m.spawnX + 400, y: m.spawnY }, 200)
    const before = Math.hypot(m.x - m.spawnX, m.y - m.spawnY)
    expect(before).toBeGreaterThan(PATROL_RADIUS + 20)
    const x0 = m.x
    const y0 = m.y
    stepMob(m, SIM_DT, MAP, null)
    // 一个子步最多走自己的速度那么远
    expect(Math.hypot(m.x - x0, m.y - y0)).toBeLessThan(MOBS.hongdiao.speed * SIM_DT + 1)
    run(m, null, 600)
    expect(Math.abs(Math.hypot(m.x - m.spawnX, m.y - m.spawnY) - PATROL_RADIUS)).toBeLessThan(3)
  })

  it('巡逻全程不进障碍', () => {
    for (const sp of MOB_SPAWNS) {
      const m = newMob(sp)
      for (let i = 0; i < 1200; i++) {
        stepMob(m, SIM_DT, MAP, null)
        expect(blocked(MAP, m.x, m.y, 0), `${sp.id} 第 ${i} 步撞障碍`).toBe(false)
      }
    }
  })
})

describe('stepMob 追击与攻击', () => {
  it('玩家进感知范围时朝玩家移动（两轴都动）', () => {
    const m = mk('zhuyeqing')
    const target = { x: m.x + 100, y: m.y + 100 }
    const d0 = Math.hypot(target.x - m.x, target.y - m.y)
    run(m, target, 10)
    expect(Math.hypot(target.x - m.x, target.y - m.y)).toBeLessThan(d0)
  })

  it('感知范围按 2D 距离算，不是只看 x', () => {
    const m = mk('zhuyeqing')
    // x 只差 10，但 y 差 900 → 2D 距离远超 senseRange 200，不该追
    const far = { x: m.x + 10, y: m.y + 900 }
    const x0 = m.x
    const y0 = m.y
    run(m, far, 3)
    expect(Math.hypot(m.x - x0, m.y - y0)).toBeLessThan(6)
  })

  it('进入攻击距离后产生 attack 动作并进入 CD', () => {
    const m = mk('zhuyeqing')
    const target = { x: m.x + 20, y: m.y }
    const acts = run(m, target, 1)
    expect(acts).toEqual([{ type: 'attack' }])
    expect(m.attackCd).toBeGreaterThan(0)
  })

  it('CD 未走完不会连续出手', () => {
    const m = mk('zhuyeqing')
    const target = { x: m.x + 20, y: m.y }
    run(m, target, 1)
    expect(run(m, target, 2)).toEqual([])
  })

  it('出手时朝向转向玩家', () => {
    const m = mk('zhuyeqing')
    run(m, { x: m.x, y: m.y + 20 }, 1)
    expect(m.facing).toBeCloseTo(Math.PI / 2, 3)
  })

  it('减速时追击位移减半', () => {
    const a = mk('hongdiao')
    const b = mk('hongdiao', { slow: 1 })
    const target = { x: a.x + 150, y: a.y }
    const ax0 = a.x
    const bx0 = b.x
    run(a, target, 1)
    run(b, { x: b.x + 150, y: b.y }, 1)
    expect(b.x - bx0).toBeCloseTo((a.x - ax0) * SLOW_FACTOR, 4)
  })
})

describe('stepMob 击退与硬直', () => {
  it('昏迷时既不移动（除了击退滑行）也不攻击', () => {
    const m = mk('zhuyeqing', { stun: 1, vx: 0, vy: 0 })
    const x0 = m.x
    const y0 = m.y
    expect(run(m, { x: m.x + 20, y: m.y }, 5)).toEqual([])
    expect(m.x).toBeCloseTo(x0, 6)
    expect(m.y).toBeCloseTo(y0, 6)
  })

  it('击退速度按摩擦系数衰减，最终归零', () => {
    const m = mk('zhuyeqing', { stun: 1, vx: 180, vy: 120 })
    const x0 = m.x
    run(m, null, 1)
    expect(m.x).toBeGreaterThan(x0)
    run(m, null, 60)
    expect(m.vx).toBe(0)
    expect(m.vy).toBe(0)
  })

  it('被击退推进障碍里时下一步被推回可通行处', () => {
    // 直接把怪放进中心村西北角块，再给一步
    const m = mk('zhuyeqing', { x: 1088, y: 1088, stun: 1, vx: 0, vy: 0 })
    stepMob(m, SIM_DT, MAP, null)
    expect(blocked(MAP, m.x, m.y, 0)).toBe(false)
  })
})

describe('stepMob 死亡与重生', () => {
  it('倒计时走完在巡逻圆的相位 0 处满血复活', () => {
    const m = mk('xiaomihou', {
      x: 300, y: 300, dead: true, hp: 0, respawn: MOB_RESPAWN_S, lastHitBy: 'p1',
    })
    run(m, null, Math.ceil(MOB_RESPAWN_S / SIM_DT) + 1)
    expect(m.dead).toBe(false)
    expect(m.hp).toBe(m.maxHp)
    expect(m.lastHitBy).toBeNull()
    // 复活那一步落在相位 0，循环可能多跑一步，留点余量
    expect(Math.hypot(m.x - (m.spawnX + PATROL_RADIUS), m.y - m.spawnY)).toBeLessThan(6)
  })

  it('死亡期间不动不攻击', () => {
    const m = mk('zhuyeqing', { dead: true, hp: 0, respawn: MOB_RESPAWN_S })
    const x0 = m.x
    expect(run(m, { x: m.x + 10, y: m.y }, 5)).toEqual([])
    expect(m.x).toBe(x0)
  })
})

describe('stepProjectile 追踪弹道', () => {
  function mkProj(over: Partial<ProjectileState> = {}): ProjectileState {
    return {
      id: 'pr1', kind: 'chiyanxi', ownerId: 'p1', targetId: 'm1',
      x: 1200, y: 1200, vx: 420, vy: 0,
      radius: 12, damage: 10, slowSec: 0, traveled: 0, maxRange: 224,
      ...over,
    }
  }

  it('每步把速度方向重新指向目标，速率不变', () => {
    const pr = mkProj()
    const speed0 = Math.hypot(pr.vx, pr.vy)
    stepProjectile(pr, SIM_DT, MAP, { x: 1200, y: 1400 })
    expect(Math.hypot(pr.vx, pr.vy)).toBeCloseTo(speed0, 6)
    expect(pr.vy).toBeGreaterThan(0)
  })

  it('没有目标时直飞，方向不变', () => {
    const pr = mkProj()
    stepProjectile(pr, SIM_DT, MAP, null)
    expect(pr.vy).toBe(0)
    expect(pr.x).toBeGreaterThan(1200)
  })

  it('飞够 maxRange 后销毁', () => {
    const pr = mkProj({ maxRange: 30 })
    let alive = true
    for (let i = 0; i < 100 && alive; i++) alive = stepProjectile(pr, SIM_DT, MAP, null)
    expect(alive).toBe(false)
    expect(pr.traveled).toBeGreaterThanOrEqual(30)
  })

  it('飞出地图边界后销毁', () => {
    const pr = mkProj({ x: 10, y: 10, vx: -400, vy: 0, maxRange: 99999 })
    let alive = true
    for (let i = 0; i < 100 && alive; i++) alive = stepProjectile(pr, SIM_DT, MAP, null)
    expect(alive).toBe(false)
  })

  it('障碍不拦弹丸 —— 锁定必中，被墙挡下会自相矛盾', () => {
    // 中心村西北角块横切在路上
    const pr = mkProj({ x: 1000, y: 1088, vx: 400, vy: 0, maxRange: 99999 })
    for (let i = 0; i < 20; i++) {
      expect(stepProjectile(pr, SIM_DT, MAP, null)).toBe(true)
    }
    expect(pr.x).toBeGreaterThan(1136)
  })
})
```

- [ ] **Step 2: 跑测试确认失败**

```
npx vitest run tests/sim.mob.test.ts
```
预期：FAIL，`newMob` 返回的对象缺 `patrolPhase`、`x` 不在圆上。

- [ ] **Step 3: 改 `server/spawner.ts` 的 `newMob`**

`server/spawner.ts:5-30` 替换成：

```ts
export function newMob(sp: SpawnPoint): MobState {
  const cfg = MOBS[sp.type]
  return {
    id: sp.id,
    type: sp.type,
    // sp.x / sp.y 是巡逻圆心。怪出生在相位 0 的位置（圆心正右方），
    // 这样第一个子步不会从圆心瞬移到圆上。
    x: sp.x + PATROL_RADIUS,
    y: sp.y,
    vx: 0,
    vy: 0,
    facing: 0,
    hp: cfg.maxHp,
    maxHp: cfg.maxHp,
    attackCd: 0,
    stun: 0,
    slow: 0,
    respawn: 0,
    dead: false,
    anim: 'idle',
    spawnX: sp.x,
    spawnY: sp.y,
    patrolPhase: 0,
    lastHitBy: null,
  }
}
```

并把第 1-3 行的 import 补上 `PATROL_RADIUS`：

```ts
import { PATROL_RADIUS } from '../shared/constants'
import { MOBS, MOB_SPAWNS, type SpawnPoint } from '../shared/mobs'
import type { ItemId, MobState, MobType } from '../shared/types'
import type { Room } from './room'
```

- [ ] **Step 4: 跑测试确认通过**

```
npx vitest run tests/sim.mob.test.ts
```
预期：PASS。特别确认「巡逻全程不进障碍」那条——它把 `tests/map.test.ts` 的静态几何约束延伸成了动态验证。

- [ ] **Step 5: 提交**

```bash
git add server/spawner.ts tests/sim.mob.test.ts
git commit -m "feat: 怪出生在巡逻圆上，spawnX/Y 语义改成圆心

patrolMin/patrolMax 换成 patrolPhase。怪出生与复活都落在相位 0
（圆心正右方 PATROL_RADIUS 处），避免第一个子步从圆心瞬移到圆上。
新增弹丸追踪测试，含「障碍不拦弹丸」——锁定必中的必然推论。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 7: 协议层

`Input` 载荷换成 `{ seq, cmd }`，快照字段跟着调整。校验函数是唯一接触未受信任输入的地方，命令的形状校验必须严。

**Files:**
- Modify: `shared/protocol.ts`
- Test: `tests/protocol.test.ts`

**Interfaces:**
- Consumes: `Command` / `Input` / `Facing` / `Waypoint`（Task 4、Task 3）
- Produces:
  ```ts
  // ClientMsg 的 input 分支不变：{ t: 'input'; inputs: Input[] }
  // PlayerNet.facing: number（类型别名 Facing 已改）
  // SelfNet 新增 targetId: string | null 与 moveTarget: Waypoint | null
  // MobNet.facing: number；新增 patrolPhase 不进网络（渲染不需要）
  // CastEvent 新增 tx?: number; ty?: number（技能落点，只有 ground_aoe 用）
  export function parseClientMsg(raw: string): ClientMsg | null   // 签名不变
  ```

- [ ] **Step 1: 写失败的测试**

在 `tests/protocol.test.ts` 末尾追加（既有的 `validNickname` / `sanitizeChat` / `join` / `chat` / `pickup` / `useItem` 相关测试**一条都不改**）：

```ts
describe('parseClientMsg 的 input 命令校验', () => {
  const wrap = (inputs: unknown) => JSON.stringify({ t: 'input', inputs })

  it('cmd 为 null 的子步是合法的（绝大多数子步都是这样）', () => {
    const m = parseClientMsg(wrap([{ seq: 0, cmd: null }]))
    expect(m).toEqual({ t: 'input', inputs: [{ seq: 0, cmd: null }] })
  })

  it('缺 cmd 字段视为 null', () => {
    const m = parseClientMsg(wrap([{ seq: 3 }]))
    expect(m).toEqual({ t: 'input', inputs: [{ seq: 3, cmd: null }] })
  })

  it('moveTo 必须带两个有限数', () => {
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'moveTo', x: 12, y: 34 } }])))
      .toEqual({ t: 'input', inputs: [{ seq: 0, cmd: { type: 'moveTo', x: 12, y: 34 } }] })
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'moveTo', x: 12 } }]))).toBeNull()
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'moveTo', x: 'a', y: 1 } }]))).toBeNull()
  })

  it('拒绝 NaN 与 Infinity —— 它们会把寻路和位置一起毒掉', () => {
    for (const bad of ['NaN', 'Infinity', '-Infinity']) {
      const raw = `{"t":"input","inputs":[{"seq":0,"cmd":{"type":"moveTo","x":${bad},"y":0}}]}`
      // JSON.parse 本身就拒绝这三个字面量，等于双重保险
      expect(parseClientMsg(raw)).toBeNull()
    }
    // 走得通 JSON 的那条路：字符串数字也必须拒
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'moveTo', x: '1e999', y: 0 } }]))).toBeNull()
  })

  it('attackTarget 的 id 必须是长度 1..64 的字符串', () => {
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'attackTarget', id: 'm1' } }])))
      .toEqual({ t: 'input', inputs: [{ seq: 0, cmd: { type: 'attackTarget', id: 'm1' } }] })
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'attackTarget', id: '' } }]))).toBeNull()
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'attackTarget', id: 'x'.repeat(65) } }]))).toBeNull()
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'attackTarget' } }]))).toBeNull()
  })

  it('cast 可以不带落点，带了就必须是两个数', () => {
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'cast' } }])))
      .toEqual({ t: 'input', inputs: [{ seq: 0, cmd: { type: 'cast' } }] })
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'cast', x: 5, y: 6 } }])))
      .toEqual({ t: 'input', inputs: [{ seq: 0, cmd: { type: 'cast', x: 5, y: 6 } }] })
    // 只给一半：当作不带落点处理，不算非法
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'cast', x: 5 } }])))
      .toEqual({ t: 'input', inputs: [{ seq: 0, cmd: { type: 'cast' } }] })
  })

  it('stop 不带任何参数', () => {
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'stop' } }])))
      .toEqual({ t: 'input', inputs: [{ seq: 0, cmd: { type: 'stop' } }] })
  })

  it('未知命令类型整条消息作废', () => {
    expect(parseClientMsg(wrap([{ seq: 0, cmd: { type: 'jump' } }]))).toBeNull()
    expect(parseClientMsg(wrap([{ seq: 0, cmd: 'moveTo' }]))).toBeNull()
  })

  it('seq 必须是非负整数', () => {
    expect(parseClientMsg(wrap([{ seq: -1, cmd: null }]))).toBeNull()
    expect(parseClientMsg(wrap([{ seq: 1.5, cmd: null }]))).toBeNull()
  })

  it('单条消息里的输入条数上限仍然生效', () => {
    const many = Array.from({ length: 61 }, (_, i) => ({ seq: i, cmd: null }))
    expect(parseClientMsg(wrap(many))).toBeNull()
    expect(parseClientMsg(wrap([]))).toBeNull()
  })
})
```

- [ ] **Step 2: 跑测试确认失败**

```
npx vitest run tests/protocol.test.ts
```
预期：FAIL，`parseInput` 还在校验 `left/right/jump/attack/skill` 五个布尔，带 `cmd` 的输入被判非法。

- [ ] **Step 3: 改 `shared/protocol.ts`**

第 3-5 行的 import 换成：

```ts
import type {
  AnimName, ClassId, Facing, Input, InventorySlot, ItemId, MobType,
  ProjKind, Waypoint, Command,
} from './types'
```

`SelfNet` 追加两个字段：

```ts
  /**
   * 锁定的普攻目标与移动落点。只发给本人——别人不需要知道我在追谁。
   * 重连时客户端靠 moveTarget 重算 path（path 本身是派生状态，不进协议）。
   */
  targetId: string | null
  moveTarget: Waypoint | null
```

`CastEvent` 追加落点，并改注释：

```ts
/**
 * 一次出招。客户端据此播特效——特效几何一律由 `CLASSES[cls]` 的 AttackSpec 现算，
 * 所以这里只带「谁、用哪招、在哪、朝哪、落点」，不带半径之类的数值。
 * x / y 是玩家**圆心**（横版时代是包围盒左上角）。
 * facing 是弧度。tx / ty 只有 ground_aoe 用得上——落点由玩家点击决定，
 * 客户端不能再从 facing 反推。
 */
export interface CastEvent {
  type: 'cast'
  playerId: string
  cls: ClassId
  which: 'attack' | 'skill'
  x: number
  y: number
  facing: Facing
  tx?: number
  ty?: number
}
```

把 `isBool` 与 `parseInput`（第 139-156 行）替换成：

```ts
/** 有限数字才收。字符串、NaN、Infinity 一律拒——它们会把寻路和位置一起毒掉 */
function finiteNum(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null
}

function parseCommand(v: unknown): Command | null {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return null
  const o = v as Record<string, unknown>
  switch (o.type) {
    case 'moveTo': {
      const x = finiteNum(o.x)
      const y = finiteNum(o.y)
      if (x === null || y === null) return null
      return { type: 'moveTo', x, y }
    }
    case 'attackTarget': {
      if (typeof o.id !== 'string' || o.id.length === 0 || o.id.length > 64) return null
      return { type: 'attackTarget', id: o.id }
    }
    case 'cast': {
      const x = finiteNum(o.x)
      const y = finiteNum(o.y)
      // 只给一半坐标当作不带落点，不算非法——无蓄气技能本来就不需要落点
      if (x === null || y === null) return { type: 'cast' }
      return { type: 'cast', x, y }
    }
    case 'stop':
      return { type: 'stop' }
    default:
      return null
  }
}

function parseInput(v: unknown): Input | null {
  if (typeof v !== 'object' || v === null) return null
  const o = v as Record<string, unknown>
  if (!Number.isInteger(o.seq) || (o.seq as number) < 0) return null
  const seq = o.seq as number
  // 绝大多数子步没有命令，缺字段与显式 null 等价
  if (o.cmd === null || o.cmd === undefined) return { seq, cmd: null }
  const cmd = parseCommand(o.cmd)
  if (!cmd) return null
  return { seq, cmd }
}
```

- [ ] **Step 4: 跑测试确认通过**

```
npx vitest run tests/protocol.test.ts
```
预期：PASS，新增的 11 条与既有的全部通过。

- [ ] **Step 5: 提交**

```bash
git add shared/protocol.ts tests/protocol.test.ts
git commit -m "feat: 协议改成每子步带一条可空命令

Input 从 5 个布尔变 { seq, cmd: Command | null }，seq 与子步仍 1:1。
targetId/moveTarget 放 SelfNet（只有本人需要），path 不进协议。
CastEvent 加 tx/ty —— 落点由点击决定，客户端不能再从 facing 反推。
命令校验拒掉 NaN/Infinity/字符串数字。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 8: 服务端接线

`combatResolve` 换判定、`loop` 换输入模型、`room` / `net` 跟着调整，然后把 7 个服务端集成测试与 `sim.respawn.test.ts` 的输入构造改过来。`combatResolve` 与 `loop` 必须一起落地——`resolvePlayerAction` 的签名变了。

**Files:**
- Modify: `server/combatResolve.ts`
- Modify: `server/room.ts`（`newPlayer` 新字段、`ClientCtx` 换字段）
- Modify: `server/loop.ts`
- Modify: `server/net.ts`
- Test: `tests/server.skills.test.ts`、`server.cast.test.ts`、`server.combat.test.ts`、`server.drops.test.ts`、`server.progress.test.ts`、`server.useitem.test.ts`、`server.join.test.ts`、`server.chat.test.ts`、`sim.respawn.test.ts`

**Interfaces:**
- Consumes: `StepCtx` / `stepPlayer` / `stepMob` / `stepProjectile`（Task 5）、`circlesOverlap` / `inRange` / `attackRangeOf`（Task 4）、`SelfNet` / `CastEvent`（Task 7）
- Produces:
  ```ts
  // server/combatResolve.ts
  export function resolvePlayerAction(
    room: Room, p: PlayerState, which: 'attack' | 'skill', tx?: number, ty?: number,
  ): void
  export function stepProjectiles(room: Room): void          // 签名不变
  export function resolveMobAttack(room: Room, m: MobState): void   // 签名不变
  export function grantExp(room: Room, playerId: string, amount: number): void  // 不变
  export function killMob(room: Room, m: MobState, killerId: string | null, rand?: () => number): void  // 不变

  // server/room.ts —— ClientCtx 删 lastInputApplied / missedSubsteps，加 cmdBudget
  export interface ClientCtx {
    id: string; token: string; send(msg: ServerMsg): void
    inputQueue: Input[]
    lastSeqAccepted: number
    lastAckSeq: number
    inputBudget: number
    /** 非空命令的配额，每 tick 按 MAX_CMDS_PER_SEC 回充 */
    cmdBudget: number
    chatCooldown: number
  }
  ```

- [ ] **Step 1: 改 `server/combatResolve.ts`**

第 1-12 行的 import 换成：

```ts
import { CLASSES, damageOf, type AttackSpec } from '../shared/classes'
import {
  DROP_TTL_S, KNOCKBACK_STUN_S, LEVELUP_ATK_GAIN, LEVELUP_HP_GAIN,
  MOB_R, MOB_RESPAWN_S, PLAYER_R, PLAYER_RESPAWN_S,
  SIM_DT, SUBSTEPS_PER_TICK, expToNext,
} from '../shared/constants'
import { rollDrops } from './spawner'
import { circlesOverlap, inRange } from '../shared/combat'
import { MOBS } from '../shared/mobs'
import { stepProjectile } from '../shared/sim'
import type { MobState, PlayerState, ProjectileState } from '../shared/types'
import type { Room } from './room'
```

删掉 `centerOf`（第 75-77 行）——`x/y` 本身就是圆心了。

`applyMelee` 换成 `applyTargeted`：

```ts
/** 锁定必中：目标还活着且在射程内就吃伤害，没有任何几何判定 */
function applyTargeted(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'targeted' }>,
): void {
  if (!p.targetId) return
  const m = room.mobs.get(p.targetId)
  if (!m || m.dead) return
  if (!inRange(p.x, p.y, PLAYER_R, m.x, m.y, MOB_R, spec.range)) return
  if (spec.stun) m.stun = spec.stun
  hurtMob(room, m, damageOf(p.atk, spec.dmgMul), p.id)
}
```

`applySelfAoe` 的击退换成 2D：

```ts
function applySelfAoe(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'self_aoe' }>,
): void {
  const dmg = damageOf(p.atk, spec.dmgMul)
  for (const m of room.mobs.values()) {
    if (m.dead) continue
    if (!circlesOverlap(p.x, p.y, spec.radius, m.x, m.y, MOB_R)) continue
    // 沿「施法者 → 怪」方向推。圆心重合时随便挑正右，避免除零
    const dx = m.x - p.x
    const dy = m.y - p.y
    const d = Math.hypot(dx, dy)
    const ux = d > 0.001 ? dx / d : 1
    const uy = d > 0.001 ? dy / d : 0
    m.vx = ux * spec.knockback
    m.vy = uy * spec.knockback
    // 给一小段硬直，否则下一个子步 stepMob 的 AI 就把速度覆盖掉，击退等于没做
    m.stun = Math.max(m.stun, KNOCKBACK_STUN_S)
    hurtMob(room, m, dmg, p.id)
  }
}
```

`spawnProjectile` 改成朝锁定目标发追踪弹：

```ts
function spawnProjectile(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'projectile' }>,
): void {
  if (!p.targetId) return
  const m = room.mobs.get(p.targetId)
  if (!m || m.dead) return
  const dx = m.x - p.x
  const dy = m.y - p.y
  const d = Math.hypot(dx, dy) || 1
  const pr: ProjectileState = {
    id: room.nextProjId(),
    kind: spec.proj,
    ownerId: p.id,
    targetId: m.id,
    // 从身体边缘出膛，别从圆心冒出来
    x: p.x + (dx / d) * (PLAYER_R + 6),
    y: p.y + (dy / d) * (PLAYER_R + 6),
    vx: (dx / d) * spec.speed,
    vy: (dy / d) * spec.speed,
    radius: spec.radius,
    damage: damageOf(p.atk, spec.dmgMul),
    slowSec: spec.slow ?? 0,
    traveled: 0,
    maxRange: spec.maxRange,
  }
  room.projectiles.set(pr.id, pr)
}
```

`applyGroundAoe` 落点改成用点击坐标（按射程夹住）：

```ts
/**
 * 落点由玩家点击决定，但**必须由服务端夹回射程内**——tx/ty 来自客户端命令，
 * 不夹的话改客户端就能全图落雷。
 */
function applyGroundAoe(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'ground_aoe' }>,
  tx?: number, ty?: number,
): void {
  const wantX = tx ?? p.x + Math.cos(p.facing) * spec.range
  const wantY = ty ?? p.y + Math.sin(p.facing) * spec.range
  const dx = wantX - p.x
  const dy = wantY - p.y
  const d = Math.hypot(dx, dy)
  let lx = wantX
  let ly = wantY
  if (d > spec.range && d > 0.001) {
    lx = p.x + (dx / d) * spec.range
    ly = p.y + (dy / d) * spec.range
  }
  lx = Math.max(0, Math.min(room.map.width, lx))
  ly = Math.max(0, Math.min(room.map.height, ly))

  const dmg = damageOf(p.atk, spec.dmgMul)
  for (const m of room.mobs.values()) {
    if (m.dead) continue
    if (!circlesOverlap(lx, ly, spec.radius, m.x, m.y, MOB_R)) continue
    hurtMob(room, m, dmg, p.id)
  }
}
```

`applyAllyArea` 换圆判定：

```ts
function applyAllyArea(
  room: Room, p: PlayerState, spec: Extract<AttackSpec, { kind: 'ally_area' }>,
): void {
  for (const other of room.players.values()) {
    if (other.dead) continue
    if (!circlesOverlap(p.x, p.y, spec.radius, other.x, other.y, PLAYER_R)) continue
    const before = other.hp
    other.hp = Math.min(other.maxHp, other.hp + spec.heal)
    room.events.push({
      type: 'heal', targetId: other.id,
      amount: other.hp - before, x: other.x, y: other.y,
    })
  }
}
```

`resolvePlayerAction` 加落点参数并换分支：

```ts
/** 结算玩家的一次出招，覆盖全部 5 种判定原型。tx/ty 只有 ground_aoe 用得上 */
export function resolvePlayerAction(
  room: Room, p: PlayerState, which: 'attack' | 'skill',
  tx?: number, ty?: number,
): void {
  if (p.dead) return
  if (which === 'skill' && !p.hasSkill) return
  const cfg = CLASSES[p.cls]
  const spec: AttackSpec = which === 'attack' ? cfg.attack : cfg.skill

  switch (spec.kind) {
    case 'targeted': applyTargeted(room, p, spec); break
    case 'self_aoe': applySelfAoe(room, p, spec); break
    case 'projectile': spawnProjectile(room, p, spec); break
    case 'ground_aoe': applyGroundAoe(room, p, spec, tx, ty); break
    case 'ally_area': applyAllyArea(room, p, spec); break
  }
}
```

`stepProjectiles` 喂目标位置并换命中判定：

```ts
export function stepProjectiles(room: Room): void {
  for (const pr of [...room.projectiles.values()]) {
    let alive = true
    for (let i = 0; i < SUBSTEPS_PER_TICK && alive; i++) {
      const t = pr.targetId ? room.mobs.get(pr.targetId) : undefined
      const targetPos = t && !t.dead ? { x: t.x, y: t.y } : null
      alive = stepProjectile(pr, SIM_DT, room.map, targetPos)
      if (!alive) break
      for (const m of room.mobs.values()) {
        if (m.dead) continue
        if (!circlesOverlap(pr.x, pr.y, pr.radius, m.x, m.y, MOB_R)) continue
        if (pr.slowSec > 0) m.slow = pr.slowSec
        hurtMob(room, m, pr.damage, pr.ownerId)
        alive = false
        break
      }
    }
    if (!alive) room.projectiles.delete(pr.id)
  }
}
```

`resolveMobAttack` 换成射程判定（手写的 `reach` 盒整段删掉）：

```ts
export function resolveMobAttack(room: Room, m: MobState): void {
  if (m.dead) return
  const cfg = MOBS[m.type]
  for (const p of room.players.values()) {
    if (p.dead) continue
    if (!inRange(m.x, m.y, MOB_R, p.x, p.y, PLAYER_R, cfg.attackRange)) continue
    hurtPlayer(room, p, cfg.atk)
  }
}
```

- [ ] **Step 2: 改 `server/room.ts`**

`ClientCtx` 删 `lastInputApplied` / `missedSubsteps` 两个字段，加 `cmdBudget: number`，并把 `inputQueue` 的注释补一句：

```ts
export interface ClientCtx {
  id: string
  token: string
  send(msg: ServerMsg): void
  /** 待应用的输入，按 seq 递增。每子步取一条，seq 与子步 1:1 */
  inputQueue: Input[]
  /** 收下过的最大 seq，用于去重 */
  lastSeqAccepted: number
  /** 已应用到模拟的最大 seq，回给客户端做和解 */
  lastAckSeq: number
  /** 输入配额，每 tick 按 MAX_INPUTS_PER_SEC 回充 */
  inputBudget: number
  /** 非空命令的配额，每 tick 按 MAX_CMDS_PER_SEC 回充。超限只抹 cmd，不丢子步 */
  cmdBudget: number
  /** 聊天冷却剩余秒数 */
  chatCooldown: number
}
```

`newPlayer` 删 `onGround`，加四个新字段，`facing` 初值改 0：

```ts
    x: map.spawnX,
    y: map.spawnY,
    vx: 0,
    vy: 0,
    facing: 0,
    hp: c.maxHp,
    // ...
    inventory: [],
    moveTarget: null,
    path: [],
    targetId: null,
    castTarget: null,
    attackCd: 0,
```

- [ ] **Step 3: 改 `server/loop.ts`**

第 1-15 行换成：

```ts
import { CLASSES, attackRangeOf, castTimeOf } from '../shared/classes'
import {
  MAX_CMDS_PER_SEC, MAX_INPUTS_PER_SEC, MOB_R, SIM_DT, SUBSTEPS_PER_TICK,
  TICK_DT, TICK_RATE, expToNext,
} from '../shared/constants'
import { stepMob, stepPlayer, type StepCtx } from '../shared/sim'
import type { DropNet, MobNet, PlayerNet, ProjNet, SelfNet, ServerMsg } from '../shared/protocol'
import type { DropState, Input, MobState, PlayerState, ProjectileState, Waypoint } from '../shared/types'
import type { ClientCtx, Room } from './room'
import { resolveMobAttack, resolvePlayerAction, stepProjectiles } from './combatResolve'
```

`IDLE_INPUT` / `MAX_MISSED_SUBSTEPS` / `nextInput` 三段（第 12-31 行）换成：

```ts
/**
 * 取本子步该用的输入。队列空了**不再沿用上一条**——
 * 横版时代那么做是为了让按住的方向键在丢包时继续生效；
 * 命令式输入下重放一条 moveTo 会重新寻路，而移动状态本来就存在
 * PlayerState.path 里，缺输入的子步照常沿路径走就是对的。
 */
function nextInput(c: ClientCtx): Input {
  const queued = c.inputQueue.shift()
  if (queued) {
    c.lastAckSeq = queued.seq
    return queued
  }
  return { seq: c.lastAckSeq, cmd: null }
}
```

`pushCastEvent` 加落点参数：

```ts
function pushCastEvent(
  room: Room, p: PlayerState, which: 'attack' | 'skill',
  tx?: number, ty?: number,
): void {
  if (p.dead) return
  if (which === 'skill' && !p.hasSkill) return
  const r2 = (v: number) => Math.round(v * 100) / 100
  room.events.push({
    type: 'cast',
    playerId: p.id,
    cls: p.cls,
    which,
    x: r2(p.x),
    y: r2(p.y),
    facing: Math.round(p.facing * 1000) / 1000,
    ...(tx !== undefined && ty !== undefined ? { tx: r2(tx), ty: r2(ty) } : {}),
  })
}
```

`applyInputs` 换成：

```ts
function applyInputs(room: Room): void {
  for (const [id, p] of room.players) {
    const c = room.clients.get(id)
    if (!c) continue
    const cfg = CLASSES[p.cls]
    // ctx 每 tick 建一次，targetPos 在子步循环里刷新
    const ctx: StepCtx = {
      dt: SIM_DT,
      map: room.map,
      speed: cfg.speed,
      attackCd: cfg.attackCd,
      skillCd: cfg.skillCd,
      castTime: castTimeOf(p.cls),
      attackRange: attackRangeOf(p.cls),
      targetPos: null,
    }
    for (let i = 0; i < SUBSTEPS_PER_TICK; i++) {
      const t = p.targetId ? room.mobs.get(p.targetId) : undefined
      if (p.targetId && (!t || t.dead)) p.targetId = null
      ctx.targetPos = t && !t.dead ? { x: t.x, y: t.y } : null

      const input = nextInput(c)
      for (const a of stepPlayer(p, input.cmd, ctx)) {
        // castDone 是蓄气结束的那一步，与无蓄气的 skill 一样按技能结算
        const which: 'attack' | 'skill' = a.type === 'attack' ? 'attack' : 'skill'
        const tx = a.type === 'attack' ? undefined : a.tx
        const ty = a.type === 'attack' ? undefined : a.ty
        resolvePlayerAction(room, p, which, tx, ty)
        pushCastEvent(room, p, which, tx, ty)
      }
    }
  }
}
```

`nearestPlayer` 换 2D，并在 `stepMobs` 后加怪与怪的分离：

```ts
/** 取 2D 距离最近的活着的玩家。x/y 已经是圆心，不用再加半宽 */
function nearestPlayer(room: Room, m: MobState): Waypoint | null {
  let best: Waypoint | null = null
  let bestD = Infinity
  for (const p of room.players.values()) {
    if (p.dead) continue
    const d = Math.hypot(p.x - m.x, p.y - m.y)
    if (d >= bestD) continue
    bestD = d
    best = { x: p.x, y: p.y }
  }
  return best
}

/**
 * 怪与怪之间的分离推挤。**只在服务端做**：客户端对怪只做插值不做预测，
 * 所以这纯粹是表现，防止一群怪叠成一个。
 * 按 id 排序保证遍历顺序确定，不然同一帧的结果会随 Map 插入顺序变。
 */
function separateMobs(room: Room): void {
  const list = [...room.mobs.values()]
    .filter((m) => !m.dead)
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  const min = MOB_R * 2
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i]
      const b = list[j]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const d = Math.hypot(dx, dy)
      if (d >= min || d < 0.001) continue
      const push = (min - d) / 2
      a.x -= (dx / d) * push
      a.y -= (dy / d) * push
      b.x += (dx / d) * push
      b.y += (dy / d) * push
    }
  }
}

function stepMobs(room: Room): void {
  for (const m of room.mobs.values()) {
    const target = nearestPlayer(room, m)
    for (let i = 0; i < SUBSTEPS_PER_TICK; i++) {
      const acts = stepMob(m, SIM_DT, room.map, target)
      for (const _ of acts) resolveMobAttack(room, m)
    }
  }
  separateMobs(room)
}
```

`mobNet` / `playerNet` 的 `facing` 改成保留三位小数（弧度用整数会把朝向抹平）：

```ts
    facing: Math.round(m.facing * 1000) / 1000,
```
（`playerNet` 里同样一行，并删掉 `onGround` 相关内容——它本来就没进 `PlayerNet`。）

`refillBudgets` 加命令配额：

```ts
function refillBudgets(room: Room): void {
  for (const c of room.clients.values()) {
    c.inputBudget = Math.min(MAX_INPUTS_PER_SEC, c.inputBudget + MAX_INPUTS_PER_SEC * TICK_DT)
    c.cmdBudget = Math.min(MAX_CMDS_PER_SEC, c.cmdBudget + MAX_CMDS_PER_SEC * TICK_DT)
    c.chatCooldown = c.chatCooldown > TICK_DT ? c.chatCooldown - TICK_DT : 0
  }
}
```

`buildSnapshot` 的 `SelfNet` 补两个字段：

```ts
  const self: SelfNet = {
    exp: me.exp,
    expNext: expToNext(me.level),
    wuzhu: me.wuzhu,
    hasSkill: me.hasSkill,
    attackCd: me.attackCd,
    skillCd: me.skillCd,
    castRemain: me.castRemain,
    inventory: me.inventory,
    targetId: me.targetId,
    moveTarget: me.moveTarget ? { ...me.moveTarget } : null,
  }
```

- [ ] **Step 4: 改 `server/net.ts`**

第 3-6 行 import 删掉 `PLAYER_H` / `PLAYER_W`，加 `MAX_CMDS_PER_SEC`：

```ts
import {
  CHAT_COOLDOWN_S, JINCHUANGYAO_HEAL, LEVELUP_ATK_GAIN, LEVELUP_HP_GAIN,
  MAX_CMDS_PER_SEC, MAX_INPUTS_PER_SEC, PICKUP_RANGE, TICK_RATE,
} from '../shared/constants'
```

`handlePickup` 的距离判定去掉半宽（第 21-23 行）：

```ts
  if (Math.hypot(d.x - p.x, d.y - p.y) > PICKUP_RANGE) return
```

`room.addPlayer` 的 ctx 初值换字段：

```ts
      room.addPlayer(p, {
        id, token, send,
        inputQueue: [],
        lastSeqAccepted: -1,
        lastAckSeq: -1,
        // 初值给满：每 tick 只回充 4.5 条，从 0 起步会把客户端的首个输入包整批饿死
        inputBudget: MAX_INPUTS_PER_SEC,
        cmdBudget: MAX_CMDS_PER_SEC,
        chatCooldown: 0,
      })
```

`case 'input'` 换成：

```ts
      case 'input': {
        // 超配额只丢超出的部分，不整批丢——整批丢会让轻微超速的客户端完全卡住
        const allowed = Math.floor(c.inputBudget)
        if (allowed <= 0) return
        const ordered = [...msg.inputs].sort((a, b) => a.seq - b.seq).slice(0, allowed)
        c.inputBudget -= ordered.length

        // 同一批里只留最后一条 moveTo：连点鼠标时前面几条必然被后面覆盖，
        // 提前丢掉能省掉同样多次 A*（spec 12.3 的缓解手段 2）
        let lastMoveIdx = -1
        for (let i = 0; i < ordered.length; i++) {
          if (ordered[i].cmd?.type === 'moveTo') lastMoveIdx = i
        }

        for (let i = 0; i < ordered.length; i++) {
          const inp = ordered[i]
          if (inp.seq <= c.lastSeqAccepted) continue // 去重
          c.lastSeqAccepted = inp.seq

          let cmd = inp.cmd
          if (cmd?.type === 'moveTo' && i !== lastMoveIdx) cmd = null
          if (cmd !== null) {
            // 命令配额不够就只抹 cmd，保留子步 —— 丢子步会破坏 seq 与子步的 1:1
            if (c.cmdBudget >= 1) c.cmdBudget -= 1
            else cmd = null
          }
          c.inputQueue.push({ seq: inp.seq, cmd })
        }
        if (c.inputQueue.length > INPUT_QUEUE_MAX) {
          c.inputQueue.splice(0, c.inputQueue.length - INPUT_QUEUE_MAX)
        }
        break
      }
```

- [ ] **Step 5: 改 9 个测试文件的输入构造**

**规范写法**（各文件里的局部 helper 按这个改，不要新建共享文件——现有风格是每个文件自带 helper）：

```ts
// 旧
{ seq: seq++, left: false, right: false, jump: false, attack: false, skill: false, ...over }
// 新
{ seq: seq++, cmd }        // cmd: Command | null
```

`ClientCtx` 的构造（`tests/server.skills.test.ts:15-21` 那种）改成：

```ts
function ctx(id: string): ClientCtx {
  return {
    id, token: id, send: () => {},
    inputQueue: [], lastSeqAccepted: -1, lastAckSeq: -1,
    inputBudget: 0, cmdBudget: 0, chatCooldown: 0,
  }
}
```

语义映射表——旧的「按住某键 N 帧」变成「发一条命令 + 空跑 N 个子步」：

| 旧写法 | 新写法 |
|---|---|
| `feed(c, { attack: true })` | `feed(c, { type: 'attackTarget', id: m.id })`，随后 `feed(c, null, n)` 让它走到位并出手 |
| `feed(c, { skill: true })` | `feed(c, { type: 'cast' })`；狂炎涌要带落点 `{ type: 'cast', x, y }` |
| `hold(st, { right: true }, n)` | `send(st, { type: 'moveTo', x: p.x + 400, y: p.y })` 再 `idle(st, n)` |
| `hold(st, { attack: false }, n)` | `idle(st, n)` |

逐文件要点：

1. **`tests/server.skills.test.ts`** —— `NEUTRAL` 常量删掉。所有 `resolvePlayerAction(room, p, 'attack')` 之前**必须先设 `p.targetId = m.id`**，否则 `targeted` 与 `projectile` 两个原型直接 return。狂炎涌那条改成 `resolvePlayerAction(room, p, 'skill', landX, landY)` 并断言落点被夹在 `spec.range` 内。`PLAYER_H` 的 import 删掉，摆位改成直接给圆心坐标。
2. **`tests/server.cast.test.ts`** —— `feed` 换签名。「坐标与朝向就是出招瞬间的玩家状态」那几条：`p.facing = 1` 改成 `p.facing = 0`（弧度），断言 `ev.x === p.x`（圆心，不再加半宽）。普攻要先 `p.targetId = m.id` 并把怪摆进射程。新增一条：狂炎涌的 `cast` 事件带 `tx/ty`。
3. **`tests/server.combat.test.ts`** / **`server.drops.test.ts`** / **`server.progress.test.ts`** —— 这三个主要走 `resolvePlayerAction` 与 `killMob`，只需补 `p.targetId`、把摆位坐标从「左上角」换成「圆心」。
4. **`tests/server.useitem.test.ts`** / **`server.chat.test.ts`** —— 不碰输入流，只有 `ClientCtx` 构造要改字段。
5. **`tests/server.join.test.ts`** —— `inputBatch(from, n, over)` 改成 `inputBatch(from, n, cmd)`；`{ right: true }` 换成 `{ type: 'moveTo', x: 1600, y: 1200 }`。第 138 / 156-157 行那两条限流测试断言的是**输入流**配额（`MAX_INPUTS_PER_SEC`），逻辑不变。**新增一条**：一批里发 60 条 `moveTo`，断言只有最后一条进了队列（其余 `cmd` 被抹成 `null`），验证 Step 4 的 A* 省算。
6. **`tests/sim.respawn.test.ts`** —— `NO_INPUT` 换成 `null`，`mkDead` 删 `onGround` 加四个新字段、`facing: 0`，`run` 改成用 `StepCtx`（照 `tests/sim.player.test.ts` 的 `mkCtx`）。复活位置断言从 `map.spawnX` 改成中心村坐标。

- [ ] **Step 6: 跑服务端测试**

```
npx vitest run tests/server.skills.test.ts tests/server.cast.test.ts tests/server.combat.test.ts tests/server.drops.test.ts tests/server.progress.test.ts tests/server.useitem.test.ts tests/server.join.test.ts tests/server.chat.test.ts tests/sim.respawn.test.ts
```
预期：PASS。

- [ ] **Step 7: 提交**

```bash
git add server tests/server.*.test.ts tests/sim.respawn.test.ts
git commit -m "feat: 服务端接命令输入与圆形判定

melee_box 换 targeted（锁定必中）、击退改 2D、弹丸追踪目标、
狂炎涌落点由点击决定并由服务端夹回射程内。
nextInput 不再沿用上一条输入——重放 moveTo 会重新寻路，
而移动状态本来就存在 PlayerState.path 里。
新增怪与怪的分离推挤（仅服务端，纯表现）与命令配额闸。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 9: 客户端预测、鼠标输入、投影换算

这个 task 藏着整个转向里最容易出错的一处，先说清楚。

**为什么和解需要一份 path 历史。** 服务端在 ackSeq = S 时的状态，对应的是「应用到 S 为止」的 `path`。客户端此刻的 `path` 已经走过更多 waypoint、更短了。如果拿客户端当前的 `path` 当重放基准，重放会跳过 waypoint，位置立刻发散——而这正是 spec 第 12.1 节担心的那种「沿两条不同的路走」。

解法不是把 `path` 塞进协议，而是**客户端自己记账**：每次 `predict` 记一条 `{ seq, path, moveTarget, targetId }`，`reconcile(ackSeq)` 时取 seq 等于 ackSeq 的那一条当基准。pending 通常只有十几条、每条路径十几个点，开销可以忽略，而结果是**精确**的，不是近似的。

顺带自愈：如果服务端因为命令配额把某条 `moveTo` 抹掉了，`self.moveTarget` 会与记账里的对不上，这时改为按服务端的 `moveTarget` 从服务端位置重算路径。**这是对 spec 的第 4 处补充。**

**Files:**
- Create: `client/render/project.ts`
- Create: `client/input/Mouse.ts`
- Modify: `client/net/Reconciler.ts`
- Modify: `client/input/Keys.ts`
- Test: `tests/reconciler.test.ts`（整体重写）

**Interfaces:**
- Consumes: `stepPlayer` / `StepCtx` / `clonePlayer`（Task 5）、`pathTo`（Task 3）、`attackRangeOf` / `castTimeOf`（Task 4）、`SelfNet` / `PlayerNet`（Task 7）
- Produces:
  ```ts
  // client/render/project.ts
  export const Y_SCALE: number                                     // 0.6
  export function screenY(worldY: number, height?: number): number
  export function worldYOf(screenY: number): number
  export function depthOf(worldY: number): number
  export function fillWorldCircle(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number): void
  export function strokeWorldCircle(g: Phaser.GameObjects.Graphics, x: number, y: number, r: number): void

  // client/input/Mouse.ts
  export interface MousePress { button: 'left' | 'right'; wx: number; wy: number }
  export class Mouse {
    attach(scene: Phaser.Scene): void
    detach(scene: Phaser.Scene): void
    consume(): MousePress[]
  }

  // client/net/Reconciler.ts
  predict(input: Input, map: MapDef, targetPos: Waypoint | null): SimAction[]
  reconcile(net: PlayerNet, self: SelfNet, ackSeq: number, map: MapDef, targetPos: Waypoint | null): number

  // client/input/Keys.ts —— KEY 换成 { skill:'KeyQ', stop:'KeyS', useMedicine:'KeyD',
  //   pickup:'KeyC', bag:'F2', chat:'Enter', cancel:'Escape' }；sample() 删除
  ```

- [ ] **Step 1: 写失败的测试 —— `tests/reconciler.test.ts` 整体重写**

```ts
import { describe, it, expect, beforeEach } from 'vitest'
import { Reconciler } from '../client/net/Reconciler'
import { BAJUN_EAST } from '../shared/map'
import { CLASSES, attackRangeOf, castTimeOf } from '../shared/classes'
import { CENTER_X, CENTER_Y, SIM_DT } from '../shared/constants'
import { clonePlayer, stepPlayer, type StepCtx } from '../shared/sim'
import type { Command, Input, PlayerState, Waypoint } from '../shared/types'
import type { PlayerNet, SelfNet } from '../shared/protocol'

const MAP = BAJUN_EAST

function mkPlayer(): PlayerState {
  const c = CLASSES.jianshi
  return {
    id: 'p1', nickname: '甲', cls: 'jianshi',
    x: CENTER_X, y: CENTER_Y, vx: 0, vy: 0, facing: 0,
    hp: c.maxHp, maxHp: c.maxHp, atk: c.atk, level: 1, exp: 0, wuzhu: 0,
    hasSkill: false, inventory: [],
    moveTarget: null, path: [], targetId: null, castTarget: null,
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

function mkInput(seq: number, cmd: Command | null = null): Input {
  return { seq, cmd }
}

function toNet(p: PlayerState): PlayerNet {
  return {
    id: p.id, nickname: p.nickname, cls: p.cls,
    x: p.x, y: p.y, vx: p.vx, vy: p.vy, facing: p.facing,
    hp: p.hp, maxHp: p.maxHp, level: p.level,
    anim: p.anim, stun: p.stun, slow: p.slow, dead: p.dead, respawn: p.respawn,
  }
}

function toSelf(p: PlayerState, over: Partial<SelfNet> = {}): SelfNet {
  return {
    exp: p.exp, expNext: 100, wuzhu: p.wuzhu, hasSkill: p.hasSkill,
    attackCd: p.attackCd, skillCd: p.skillCd, castRemain: p.castRemain,
    inventory: p.inventory,
    targetId: p.targetId,
    moveTarget: p.moveTarget ? { ...p.moveTarget } : null,
    ...over,
  }
}

/** 独立跑一遍权威模拟，作为对照组 */
function authoritative(from: PlayerState, inputs: Input[]): PlayerState {
  const p = clonePlayer(from)
  for (const inp of inputs) stepPlayer(p, inp.cmd, CTX)
  return p
}

const FAR: Command = { type: 'moveTo', x: CENTER_X + 500, y: CENTER_Y + 300 }

describe('Reconciler 预测', () => {
  let r: Reconciler
  let start: PlayerState

  beforeEach(() => {
    start = mkPlayer()
    r = new Reconciler()
    r.init(clonePlayer(start))
  })

  it('predict 会立刻改变本地状态', () => {
    r.predict(mkInput(0, FAR), MAP, null)
    r.predict(mkInput(1), MAP, null)
    expect(r.local.x).not.toBe(CENTER_X)
    expect(r.pendingCount).toBe(2)
  })

  it('predict 把本步触发的动作透出来', () => {
    const p = r.local
    p.hasSkill = true
    expect(r.predict(mkInput(0), MAP, null)).toEqual([])
    expect(r.predict(mkInput(1, { type: 'cast' }), MAP, null))
      .toEqual([{ type: 'skill', tx: undefined, ty: undefined }])
    // CD 中再按不该出第二次，否则特效会连闪
    expect(r.predict(mkInput(2, { type: 'cast' }), MAP, null)).toEqual([])
  })
})

describe('Reconciler 和解', () => {
  let r: Reconciler
  let start: PlayerState

  beforeEach(() => {
    start = mkPlayer()
    r = new Reconciler()
    r.init(clonePlayer(start))
  })

  it('全部确认后 pending 清空、位置等于服务器位置', () => {
    const inputs = [mkInput(0, FAR), mkInput(1), mkInput(2)]
    for (const inp of inputs) r.predict(inp, MAP, null)
    const srv = authoritative(start, inputs)

    const drift = r.reconcile(toNet(srv), toSelf(srv), 2, MAP, null)
    expect(r.pendingCount).toBe(0)
    expect(r.local.x).toBeCloseTo(srv.x, 6)
    expect(r.local.y).toBeCloseTo(srv.y, 6)
    expect(drift).toBeLessThan(0.001)
  })

  it('只确认到一半时，未确认的输入被重放，结果与全量权威模拟一致', () => {
    const inputs = [mkInput(0, FAR), ...[1, 2, 3, 4, 5].map((i) => mkInput(i))]
    for (const inp of inputs) r.predict(inp, MAP, null)

    const srvHalf = authoritative(start, inputs.slice(0, 3))
    const srvFull = authoritative(start, inputs)

    r.reconcile(toNet(srvHalf), toSelf(srvHalf), 2, MAP, null)
    expect(r.pendingCount).toBe(3)
    expect(r.local.x).toBeCloseTo(srvFull.x, 6)
    expect(r.local.y).toBeCloseTo(srvFull.y, 6)
  })

  it('无丢包时连续和解 200 步，每次纠偏距离都趋近于 0', () => {
    // 这条是 README 里「纠偏距离恒为 0」那句话的可执行凭证。
    // 200 步足够跨过多个 waypoint —— 只用几步的话跨 waypoint 的 bug 抓不到。
    const drifts: number[] = []
    let srv = clonePlayer(start)
    for (let seq = 0; seq < 200; seq++) {
      const inp = mkInput(seq, seq === 0 ? FAR : null)
      r.predict(inp, MAP, null)
      srv = authoritative(srv, [inp])
      drifts.push(r.reconcile(toNet(srv), toSelf(srv), seq, MAP, null))
    }
    for (const d of drifts) expect(d).toBeLessThan(0.001)
  })

  it('落后确认时也不发散：客户端跑在前面 20 步，路径基准取 ackSeq 那一刻的', () => {
    // path 历史存在的全部理由：客户端当前的 path 已经比 ackSeq 时更短，
    // 拿当前 path 当基准会跳过 waypoint。
    const inputs = [mkInput(0, FAR), ...Array.from({ length: 60 }, (_, i) => mkInput(i + 1))]
    for (const inp of inputs) r.predict(inp, MAP, null)

    const acked = 40
    const srv = authoritative(start, inputs.slice(0, acked + 1))
    const srvFull = authoritative(start, inputs)

    const drift = r.reconcile(toNet(srv), toSelf(srv), acked, MAP, null)
    expect(r.local.x).toBeCloseTo(srvFull.x, 6)
    expect(r.local.y).toBeCloseTo(srvFull.y, 6)
    expect(drift).toBeLessThan(0.001)
  })

  it('服务端把 moveTo 抹掉时（命令超配额），按服务端的落点重算路径而不是硬用本地的', () => {
    const inputs = [mkInput(0, FAR), mkInput(1), mkInput(2)]
    for (const inp of inputs) r.predict(inp, MAP, null)
    // 服务端没收到那条 moveTo：位置没动、moveTarget 是 null
    const srv = clonePlayer(start)
    r.reconcile(toNet(srv), toSelf(srv), 2, MAP, null)
    expect(r.local.moveTarget).toBeNull()
    expect(r.local.path).toEqual([])
    expect(r.local.x).toBeCloseTo(CENTER_X, 6)
  })

  it('服务端下发一个本地没有的 moveTarget 时，从服务端位置重算路径', () => {
    r.predict(mkInput(0), MAP, null)
    const srv = clonePlayer(start)
    srv.moveTarget = { x: CENTER_X + 400, y: CENTER_Y }
    r.reconcile(toNet(srv), toSelf(srv), 0, MAP, null)
    expect(r.local.moveTarget).toEqual({ x: CENTER_X + 400, y: CENTER_Y })
    expect(r.local.path.length).toBeGreaterThan(0)
  })

  it('服务器把玩家拉回时，本地立刻跟随服务器位置', () => {
    for (let seq = 0; seq < 5; seq++) r.predict(mkInput(seq, seq === 0 ? FAR : null), MAP, null)
    const yanked = clonePlayer(start)
    yanked.x = 300
    yanked.y = 300

    const drift = r.reconcile(toNet(yanked), toSelf(yanked), 4, MAP, null)
    expect(drift).toBeGreaterThan(100)
    expect(r.local.x).toBeCloseTo(300, 6)
    expect(r.local.y).toBeCloseTo(300, 6)
  })

  it('权威字段以服务器为准，不被本地预测覆盖', () => {
    r.predict(mkInput(0, FAR), MAP, null)
    const srv = authoritative(start, [mkInput(0, FAR)])
    srv.hp = 33
    srv.level = 4
    r.reconcile(toNet(srv), toSelf(srv, { hasSkill: true, exp: 77, wuzhu: 12, targetId: 'm3' }), 0, MAP, null)

    expect(r.local.hp).toBe(33)
    expect(r.local.level).toBe(4)
    expect(r.local.hasSkill).toBe(true)
    expect(r.local.exp).toBe(77)
    expect(r.local.wuzhu).toBe(12)
    expect(r.local.targetId).toBe('m3')
  })

  it('已确认的输入被丢弃，不会被二次重放', () => {
    for (let seq = 0; seq < 10; seq++) r.predict(mkInput(seq), MAP, null)
    const srv = authoritative(start, [])
    r.reconcile(toNet(srv), toSelf(srv), 7, MAP, null)
    expect(r.pendingCount).toBe(2)
  })
})
```

- [ ] **Step 2: 跑测试确认失败**

```
npx vitest run tests/reconciler.test.ts
```
预期：FAIL，`predict` / `reconcile` 参数个数不对。

- [ ] **Step 3: 重写 `client/net/Reconciler.ts`**

```ts
import { CLASSES, attackRangeOf, castTimeOf } from '../../shared/classes'
import { SIM_DT } from '../../shared/constants'
import { pathTo, type MapDef } from '../../shared/map'
import type { PlayerNet, SelfNet } from '../../shared/protocol'
import { clonePlayer, stepPlayer, type StepCtx } from '../../shared/sim'
import type { Input, PlayerState, SimAction, Waypoint } from '../../shared/types'

/**
 * 一条 path 记账。和解要用 ackSeq 那一刻的 path 当重放基准——
 * 客户端当前的 path 已经走得更短了，直接拿来用会跳过 waypoint。
 */
interface PathMark {
  seq: number
  path: Waypoint[]
  moveTarget: Waypoint | null
}

/** 记账条数上限。正常只有十几条（一个 RTT 的子步数），这是防泄漏的兜底 */
const MAX_MARKS = 400

function sameWaypoint(a: Waypoint | null, b: Waypoint | null): boolean {
  if (a === null || b === null) return a === b
  return a.x === b.x && a.y === b.y
}

/**
 * 本地预测与服务器和解。
 *
 * 预测：每采样一个输入就立刻在本地跑一遍 stepPlayer，并把输入压进 pending。
 * 和解：服务器快照到达后，丢掉已确认的输入，把服务器状态作为新基准，
 *       再把剩下的 pending 重放一遍——因为两端跑的是 shared/sim 里的同一份代码，
 *       无丢包时重放结果与本地预测逐位相同，纠偏距离为 0，画面不会抖。
 *
 * path 是派生状态、不进协议，所以基准里的 path 靠 marks 记账还原；
 * 服务端与本地的 moveTarget 对不上时（命令被配额抹掉）改为重算，自愈。
 */
export class Reconciler {
  private state: PlayerState | null = null
  private pending: Input[] = []
  private marks: PathMark[] = []

  init(p: PlayerState): void {
    this.state = p
    this.pending = []
    this.marks = []
  }

  get local(): PlayerState {
    if (!this.state) throw new Error('Reconciler 未 init')
    return this.state
  }

  get pendingCount(): number {
    return this.pending.length
  }

  private ctxFor(p: PlayerState, map: MapDef, targetPos: Waypoint | null): StepCtx {
    const cfg = CLASSES[p.cls]
    return {
      dt: SIM_DT,
      map,
      speed: cfg.speed,
      attackCd: cfg.attackCd,
      skillCd: cfg.skillCd,
      castTime: castTimeOf(p.cls),
      attackRange: attackRangeOf(p.cls),
      targetPos,
    }
  }

  /**
   * 返回本步预测出的动作。调用方据此立刻播本地特效——不等服务器回包，
   * 否则本地出招要迟半个 RTT 才看得见。
   * 只有这里的返回值该触发表现：reconcile 里的重放是同一批输入跑第二遍，
   * 它的返回值被丢掉，不然纠偏一次就会重复播一次特效。
   */
  predict(input: Input, map: MapDef, targetPos: Waypoint | null): SimAction[] {
    const p = this.local
    this.pending.push(input)
    const actions = stepPlayer(p, input.cmd, this.ctxFor(p, map, targetPos))
    this.marks.push({
      seq: input.seq,
      path: p.path.map((w) => ({ ...w })),
      moveTarget: p.moveTarget ? { ...p.moveTarget } : null,
    })
    if (this.marks.length > MAX_MARKS) this.marks.splice(0, this.marks.length - MAX_MARKS)
    return actions
  }

  /** 返回本次纠偏的距离（px），调用方据此决定是否平滑过渡 */
  reconcile(
    net: PlayerNet, self: SelfNet, ackSeq: number, map: MapDef,
    targetPos: Waypoint | null,
  ): number {
    const prev = this.local
    const prevX = prev.x
    const prevY = prev.y

    const mark = this.marks.find((m) => m.seq === ackSeq) ?? null
    this.pending = this.pending.filter((i) => i.seq > ackSeq)
    this.marks = this.marks.filter((m) => m.seq > ackSeq)

    const base = clonePlayer(prev)
    base.x = net.x
    base.y = net.y
    base.vx = net.vx
    base.vy = net.vy
    base.facing = net.facing
    base.hp = net.hp
    base.maxHp = net.maxHp
    base.level = net.level
    base.stun = net.stun
    base.slow = net.slow
    base.dead = net.dead
    base.respawn = net.respawn
    base.exp = self.exp
    base.wuzhu = self.wuzhu
    base.hasSkill = self.hasSkill
    base.attackCd = self.attackCd
    base.skillCd = self.skillCd
    base.castRemain = self.castRemain
    base.inventory = self.inventory.map((s) => ({ ...s }))
    base.targetId = self.targetId
    base.moveTarget = self.moveTarget ? { ...self.moveTarget } : null

    // 落点一致就用记账里的 path（精确）；对不上说明服务端抹掉或换了命令，
    // 改为按服务端的落点从服务端位置重算（自愈）。
    if (mark && sameWaypoint(mark.moveTarget, self.moveTarget)) {
      base.path = mark.path.map((w) => ({ ...w }))
    } else if (self.moveTarget) {
      base.path = pathTo(map, net.x, net.y, self.moveTarget.x, self.moveTarget.y)
    } else {
      base.path = []
    }

    // 重放。targetPos 对所有重放步用同一个值——它只在追击途中影响结果，
    // 误差上限是一个 RTT 内怪的位移，且一进射程就归零。
    const ctx = this.ctxFor(base, map, targetPos)
    for (const input of this.pending) stepPlayer(base, input.cmd, ctx)

    this.state = base
    return Math.hypot(base.x - prevX, base.y - prevY)
  }
}
```

- [ ] **Step 4: 建 `client/render/project.ts`**

```ts
import type Phaser from 'phaser'

/**
 * 伪 2.5D 投影。**只有渲染层与鼠标层认识这个系数**——
 * shared/ 下的模拟代码完全不知道投影存在，世界永远是方的。
 *
 *   screen.x = world.x
 *   screen.y = world.y × Y_SCALE − height
 *
 * 摄像机边界因此要设成 (0, 0, map.width, map.height × Y_SCALE)。
 */
export const Y_SCALE = 0.6

/** 世界 y → 屏幕 y。height 是实体的视觉高度，让它看起来是竖着立在地面上 */
export function screenY(worldY: number, height = 0): number {
  return worldY * Y_SCALE - height
}

/** 屏幕 y → 世界 y。鼠标拾取用 */
export function worldYOf(screenYValue: number): number {
  return screenYValue / Y_SCALE
}

/** 深度按世界 y 排序：y 大的画在上层，遮挡关系天然正确 */
export function depthOf(worldY: number): number {
  return Math.round(worldY)
}

/** 世界里的圆在屏幕上是椭圆。技能范围、阴影、选中环全走这两个函数 */
export function fillWorldCircle(
  g: Phaser.GameObjects.Graphics, x: number, y: number, r: number,
): void {
  g.fillEllipse(x, screenY(y), r * 2, r * 2 * Y_SCALE)
}

export function strokeWorldCircle(
  g: Phaser.GameObjects.Graphics, x: number, y: number, r: number,
): void {
  g.strokeEllipse(x, screenY(y), r * 2, r * 2 * Y_SCALE)
}
```

- [ ] **Step 5: 建 `client/input/Mouse.ts`**

```ts
import type Phaser from 'phaser'
import { worldYOf } from '../render/project'

export interface MousePress {
  button: 'left' | 'right'
  /** 世界坐标（已做反投影） */
  wx: number
  wy: number
}

/**
 * 只把鼠标按下翻译成世界坐标队列，**不做任何语义判断**——
 * 「右键点到怪算攻击、点到地算移动」是 GameScene 的事。
 * 这个边界让拾取规则改起来不用碰输入层。
 */
export class Mouse {
  private presses: MousePress[] = []

  private onDown = (p: Phaser.Input.Pointer): void => {
    this.presses.push({
      // button: 0 左键 / 2 右键
      button: p.button === 2 ? 'right' : 'left',
      wx: p.worldX,
      wy: worldYOf(p.worldY),
    })
  }

  attach(scene: Phaser.Scene): void {
    // 不关掉的话右键会弹出浏览器菜单，整个操作方式就没法用
    scene.input.mouse?.disableContextMenu()
    scene.input.on('pointerdown', this.onDown)
  }

  detach(scene: Phaser.Scene): void {
    scene.input.off('pointerdown', this.onDown)
  }

  /** 取走本帧攒下的所有按下事件 */
  consume(): MousePress[] {
    const out = this.presses
    this.presses = []
    return out
  }
}
```

- [ ] **Step 6: 精简 `client/input/Keys.ts`**

`KEY` 与 `PREVENT` 换成：

```ts
/**
 * 键位。移动与普攻归了鼠标右键，所以原来的 ←→ / 空格 / A 全部空出来。
 * 技能挪到 Q（LoL 习惯），停手 S，其余照搬《QQ三国》原作。
 */
export const KEY = {
  skill: 'KeyQ',
  stop: 'KeyS',
  useMedicine: 'KeyD',
  pickup: 'KeyC',
  bag: 'F2',
  chat: 'Enter',
  cancel: 'Escape',
} as const

/** 按下时要阻止浏览器默认行为（空格滚动页面，F2 保留位） */
const PREVENT = new Set<string>(['Space', 'F2'])
```

并**删掉 `sample()` 整个方法**（第 56-68 行）以及 `import type { Input }`——没有按住型输入了，只剩 `consumePress` 的边沿采样。

- [ ] **Step 7: 跑测试确认通过**

```
npx vitest run tests/reconciler.test.ts
```
预期：PASS。**特别确认那两条**：「连续和解 200 步纠偏都趋近 0」与「落后确认 20 步也不发散」。后者失败就说明 path 记账没生效，别绕过它——那正是 spec 12.1 的那个风险。

- [ ] **Step 8: 提交**

```bash
git add client/net/Reconciler.ts client/render/project.ts client/input/Mouse.ts client/input/Keys.ts tests/reconciler.test.ts
git commit -m "feat: 客户端预测带 path 记账，鼠标输入与投影换算

和解的重放基准必须是 ackSeq 那一刻的 path，不是客户端当前的——
当前的已经走短了，直接用会跳 waypoint 并发散。每次 predict 记一条
{seq, path, moveTarget}，reconcile 按 ackSeq 取回；服务端落点与记账
对不上时（命令被配额抹掉）改为重算，自愈。path 仍不进协议。

project.ts 是投影的唯一出处，shared/ 完全不知道 Y_SCALE 存在。
Keys 删掉 sample()，移动与普攻归鼠标右键。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 10: 渲染层

三个文件：`Sprites.ts` 换成三环障碍与竖立身体、`Backdrop.ts` 重写成三环地面、`Effects.ts` 改投影并删掉刀光弧。

仓库没有渲染测试基座（理由见 spec 第 9 节），所以本 task 的验收是**编译面**的：改完之后 `npm run typecheck` 的报错应当只剩 `client/scenes/GameScene.ts` 一个文件。视觉验收在 Task 11 的浏览器环节。

**Files:**
- Modify: `client/render/Sprites.ts`（整体重写）
- Modify: `client/render/Backdrop.ts`（整体重写）
- Modify: `client/render/Effects.ts`（改投影、删刀光弧、落点改用事件字段）

**Interfaces:**
- Consumes: `Y_SCALE` / `screenY` / `depthOf` / `fillWorldCircle` / `strokeWorldCircle`（Task 9）、`ringAt` / `Obstacle` / `MapDef`（Task 3）、`CLASSES`（Task 4）、`CastEvent`（Task 7）
- Produces:
  ```ts
  // client/render/Sprites.ts
  export function drawObstacles(scene: Phaser.Scene, map: MapDef): void
  export function makeBody(scene: Phaser.Scene, w: number, h: number, tint: number): Phaser.GameObjects.Rectangle
  export function makeShadow(scene: Phaser.Scene, r: number): Phaser.GameObjects.Ellipse
  export function makeLabel(scene: Phaser.Scene, text: string): Phaser.GameObjects.Text     // 不变
  export function makeHpBar(scene: Phaser.Scene, w: number): Phaser.GameObjects.Graphics    // 不变
  export function drawHpBar(g: Phaser.GameObjects.Graphics, x: number, y: number, ratio: number): void  // 不变

  // client/render/Backdrop.ts
  export function drawBackdrop(scene: Phaser.Scene, map: MapDef): void                      // 签名不变

  // client/render/Effects.ts
  export interface CastFx { cls: ClassId; which: 'attack' | 'skill'; x: number; y: number; facing: number; tx?: number; ty?: number }
  export interface CasterPose { cls: ClassId; x: number; y: number; facing: number; tx?: number; ty?: number }
  export function groundAoeLanding(fx: { x: number; y: number; facing: number; tx?: number; ty?: number }, range: number): { x: number; y: number }
  // playCastEffect / drawCastTelegraphs / spawnProjectileTrail / playProjectileBurst /
  // flashHit / playDeathPuff / projColor 签名不变，内部换投影
  ```

- [ ] **Step 1: 重写 `client/render/Sprites.ts`**

`drawPlatforms` / `dirtLedge` / `woodDeck` / `stoneStep` / `drawGround` 全删（它们画的是横版台面）。整个文件替换成：

```ts
import Phaser from 'phaser'
import { ringAt, type MapDef, type Obstacle } from '../../shared/map'
import { depthOf, screenY, Y_SCALE } from './project'

/**
 * 渲染层与逻辑层的唯一接缝。
 * 全部用 Graphics 画，不加载素材文件（理由见地形 spec 第 3.1 节）。
 *
 * 伪 2.5D 的三条规矩：
 *   1. 位置一律经 screenY()，纵向压缩 0.6
 *   2. 有体积的东西画成「底部椭圆阴影 + 竖立矩形」，origin 取 (0.5, 1)，
 *      这样锚点就是它站在地面上的那个点
 *   3. 深度按世界 y 排，y 大的画在上层
 */

/** 与 Backdrop.ts 同一套确定式伪随机，苔痕碎石每次打开长得一样 */
function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const BAMBOO = 0x4f7a3a
const BAMBOO_DARK = 0x35552a
const LEAF = 0x6fa04a
const STREAM = 0x4f8ba3
const STREAM_LIGHT = 0xbfe3ef
const STONE = 0x7c7669
const STONE_DARK = 0x554f45
const MOSS = 0x4f6b3a
const SHADOW = 0x000000

/**
 * 障碍的几何中心。**分环必须按中心算，不能按 o.x/o.y**——
 * 矩形的 x/y 是左上角，溪水那块 (300,620) 的左上角落在外环（距中心 1071），
 * 中心 (450,640) 才在中环（936），按左上角查会把溪水画成断墙。
 */
function centerOf(o: Obstacle): { x: number; y: number } {
  if (o.shape === 'circle') return { x: o.x, y: o.y }
  return { x: o.x + o.w / 2, y: o.y + o.h / 2 }
}

/** 障碍的视觉高度，按所在环查表。溪水贴地，没有体积 */
function heightOf(o: Obstacle): number {
  const c = centerOf(o)
  switch (ringAt(c.x, c.y)) {
    case 'bamboo': return 60
    case 'creek': return 0
    case 'ruins': return 80
  }
}

/** 竹丛：地面阴影 + 几根竹杆 + 叶簇 */
function bambooClump(
  g: Phaser.GameObjects.Graphics, x: number, y: number, r: number,
  h: number, rng: () => number,
): void {
  g.fillStyle(SHADOW, 0.28)
  g.fillEllipse(x, screenY(y), r * 2, r * 2 * Y_SCALE)
  const stalks = 4 + Math.floor(rng() * 3)
  for (let i = 0; i < stalks; i++) {
    const ox = (rng() - 0.5) * r * 1.4
    const oy = (rng() - 0.5) * r * 1.2
    const bx = x + ox
    const by = screenY(y + oy)
    const sh = h * (0.7 + rng() * 0.5)
    g.fillStyle(i % 2 === 0 ? BAMBOO : BAMBOO_DARK, 1)
    g.fillRect(bx - 2, by - sh, 4, sh)
    g.fillStyle(LEAF, 0.9)
    g.fillTriangle(bx, by - sh, bx - 12, by - sh + 10, bx + 2, by - sh + 14)
    g.fillTriangle(bx, by - sh + 4, bx + 12, by - sh + 14, bx - 2, by - sh + 18)
  }
}

/** 溪水：贴地的一片水面 + 几道波光，不挡视线所以不画高度 */
function creekWater(
  g: Phaser.GameObjects.Graphics, o: Extract<Obstacle, { shape: 'rect' }>,
  rng: () => number,
): void {
  g.fillStyle(STREAM, 0.75)
  g.fillRect(o.x, screenY(o.y), o.w, o.h * Y_SCALE)
  g.fillStyle(STREAM_LIGHT, 0.5)
  const ripples = Math.max(6, Math.floor(o.w / 14))
  for (let i = 0; i < ripples; i++) {
    const wx = o.x + rng() * o.w
    const wy = screenY(o.y + rng() * o.h)
    g.fillRect(wx, wy, 6 + rng() * 16, 1)
  }
}

/** 断墙：地面阴影 + 竖立墙体 + 砖缝 + 苔痕 */
function ruinWall(
  g: Phaser.GameObjects.Graphics, o: Extract<Obstacle, { shape: 'rect' }>,
  h: number, rng: () => number,
): void {
  const top = screenY(o.y)
  const bottom = screenY(o.y + o.h)
  g.fillStyle(SHADOW, 0.3)
  g.fillRect(o.x, top, o.w, bottom - top)
  // 墙体：从底边往上立起 h
  g.fillStyle(STONE, 1)
  g.fillRect(o.x, bottom - h, o.w, h)
  g.fillStyle(STONE_DARK, 1)
  g.fillRect(o.x, bottom - h, o.w, 4)
  g.lineStyle(1, STONE_DARK, 0.9)
  const brick = 34
  for (let bx = o.x; bx < o.x + o.w; bx += brick) {
    g.lineBetween(bx, bottom - h, bx, bottom)
  }
  for (let by = bottom - h + 16; by < bottom; by += 18) {
    g.lineBetween(o.x, by, o.x + o.w, by)
  }
  for (let i = 0; i < Math.max(2, Math.floor(o.w / 60)); i++) {
    g.fillStyle(MOSS, 0.4 + rng() * 0.3)
    g.fillRect(o.x + rng() * (o.w - 20), bottom - h + rng() * h, 10 + rng() * 14, 3)
  }
}

/**
 * 障碍按所在环挑材质：内环竹丛、中环溪水、外环断墙。
 * 归属由 ringAt 查表决定，**不在 MapDef 里加字段**——
 * 地貌是纯渲染概念，不该污染服务器也在用的碰撞数据。
 * 中心村的四个角块落在内环，走的是断墙那套画法（角块是石头砌的，不是竹子）。
 */
export function drawObstacles(scene: Phaser.Scene, map: MapDef): void {
  const g = scene.add.graphics()
  const rng = makeRng(4093)
  // 按世界 y 排序，让靠后的障碍压住靠前的
  const sorted = [...map.obstacles].sort((a, b) => a.y - b.y)
  for (const o of sorted) {
    const h = heightOf(o)
    if (o.shape === 'circle') {
      bambooClump(g, o.x, o.y, o.r, h || 60, rng)
      continue
    }
    // 中心村角块（近似正方的小 rect）与外环断墙都画成石墙
    const village = Math.abs(o.w - o.h) < 8 && o.w < 140
    if (h === 0 && !village) creekWater(g, o, rng)
    else ruinWall(g, o, h || 80, rng)
  }
  g.setDepth(depthOf(0) - 1)
  // 障碍要参与深度排序，所以按每个障碍单独设深度更准；
  // 但一整块 Graphics 只能有一个深度。折中：障碍统一压在实体之下，
  // 靠地面阴影表达前后关系。2400x2400 的图上障碍稀疏，够用。
}

/** 竖立的身体。origin (0.5, 1)：锚点是它站在地面上的那个点 */
export function makeBody(
  scene: Phaser.Scene, w: number, h: number, tint: number,
): Phaser.GameObjects.Rectangle {
  const r = scene.add.rectangle(0, 0, w, h, tint)
  r.setOrigin(0.5, 1)
  return r
}

/** 脚下的椭圆阴影。有了它才看得出实体站在哪一格地面上 */
export function makeShadow(scene: Phaser.Scene, r: number): Phaser.GameObjects.Ellipse {
  return scene.add.ellipse(0, 0, r * 2, r * 2 * Y_SCALE, 0x000000, 0.32)
}

export function makeLabel(scene: Phaser.Scene, text: string): Phaser.GameObjects.Text {
  return scene.add
    .text(0, 0, text, { fontSize: '13px', color: '#dfe3ec' })
    .setOrigin(0.5, 1)
}

export function makeHpBar(scene: Phaser.Scene, w: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics()
  g.setData('w', w)
  return g
}

export function drawHpBar(
  g: Phaser.GameObjects.Graphics, x: number, y: number, ratio: number,
): void {
  const w = g.getData('w') as number
  g.clear()
  g.fillStyle(0x000000, 0.55)
  g.fillRect(x - w / 2, y, w, 4)
  g.fillStyle(ratio > 0.3 ? 0x5ad46a : 0xe05252, 1)
  g.fillRect(x - w / 2, y, w * Math.max(0, Math.min(1, ratio)), 4)
}
```

（`drawHpBar` 的 x 从「左边缘」改成「中心」，因为身体的 origin 是 0.5——调用方直接传实体的世界 x 就行。）

- [ ] **Step 2: 重写 `client/render/Backdrop.ts`**

四层横版视差整体作废（俯视角摄像机两轴都动，视差不适用）。替换成三环地面：

```ts
import Phaser from 'phaser'
import { CENTER_X, CENTER_Y, RING_INNER, RING_MID } from '../../shared/constants'
import { ringAt, type MapDef } from '../../shared/map'
import { screenY, Y_SCALE } from './project'

/** 与 Sprites.ts 同一套确定式伪随机 */
function makeRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const GRASS = 0x466b34
const GRASS_LIGHT = 0x55803d
const SOIL = 0x6b4f34
const SAND = 0x8a7a55
const RUIN_FLOOR = 0x6e6a5f

const RING_FILL: Record<ReturnType<typeof ringAt>, number> = {
  bamboo: GRASS,
  creek: SAND,
  ruins: RUIN_FLOOR,
}

/**
 * 三环地面。没有视差层——俯视角摄像机两轴都动，横版那套「远景移动慢」
 * 在这里会看起来像地面在滑。纵深靠 Sprites.ts 的竖立障碍与阴影表达。
 *
 * 一次性画进一块 Graphics，深度压在所有实体之下。
 * 2400×2400 的图铺 32px 格子是 5625 次填充，只在 create() 跑一次，可以接受。
 */
export function drawBackdrop(scene: Phaser.Scene, map: MapDef): void {
  const g = scene.add.graphics().setDepth(-100000)
  const rng = makeRng(20260820)

  // 底色：整张图按环填色，格子粒度 64 够看出环的过渡又不至于太碎
  const step = 64
  for (let y = 0; y < map.height; y += step) {
    for (let x = 0; x < map.width; x += step) {
      const ring = ringAt(x + step / 2, y + step / 2)
      g.fillStyle(RING_FILL[ring], 1)
      g.fillRect(x, screenY(y), step, step * Y_SCALE)
    }
  }

  // 环的分界线：两道淡色圆环，让「越往外越强」看得见
  g.lineStyle(3, 0xffffff, 0.08)
  for (const r of [RING_INNER, RING_MID]) {
    g.strokeEllipse(CENTER_X, screenY(CENTER_Y), r * 2, r * 2 * Y_SCALE)
  }

  // 散落装饰：内环草簇、中环碎砂、外环碎石。纯装饰，不参与碰撞
  for (let i = 0; i < 2600; i++) {
    const x = rng() * map.width
    const y = rng() * map.height
    const sy = screenY(y)
    switch (ringAt(x, y)) {
      case 'bamboo':
        g.fillStyle(GRASS_LIGHT, 0.5)
        g.fillRect(x, sy, 2 + rng() * 5, 2)
        break
      case 'creek':
        g.fillStyle(SOIL, 0.4)
        g.fillCircle(x, sy, 1 + rng() * 2)
        break
      case 'ruins':
        g.fillStyle(0x8d887b, 0.45)
        g.fillRect(x, sy, 3 + rng() * 6, 2 + rng() * 2)
        break
    }
  }

  // 中心村的地面：一块压在角块之下的石铺，读作「这里是村子」
  g.fillStyle(0x7a7364, 0.55)
  g.fillEllipse(CENTER_X, screenY(CENTER_Y), 440, 440 * Y_SCALE)
}
```

- [ ] **Step 3: 改 `client/render/Effects.ts`**

保留：`projColor`、颜色常量、`flashHit`、`playDeathPuff`、`spawnProjectileTrail`、`playProjectileBurst` 的动效逻辑。改动如下。

1. 顶部补 import（几何一律从 `CLASSES[cls]` 的 `AttackSpec` 现算，所以不需要 `attackRangeOf`）：
   ```ts
   import { CLASSES } from '../../shared/classes'
   import { depthOf, fillWorldCircle, screenY, strokeWorldCircle, Y_SCALE } from './project'
   ```

2. `CastFx` 与 `CasterPose` 加落点、`facing` 注释改成弧度：
   ```ts
   export interface CastFx {
     cls: ClassId
     which: 'attack' | 'skill'
     /** 玩家圆心的世界坐标 */
     x: number
     y: number
     /** 朝向弧度 */
     facing: number
     /** 技能落点，只有 ground_aoe 用 */
     tx?: number
     ty?: number
   }

   export interface CasterPose {
     cls: ClassId
     x: number
     y: number
     facing: number
     tx?: number
     ty?: number
   }
   ```

3. `groundAoeLandingX` 删掉，换成：
   ```ts
   /**
    * 狂炎涌的落点。优先用事件里带的 tx/ty（玩家点的那个位置）；
    * 远端玩家蓄气时拿不到落点，退化成沿朝向的射程端点。
    * 与 server/combatResolve.applyGroundAoe 的夹取规则保持一致。
    */
   export function groundAoeLanding(
     fx: { x: number; y: number; facing: number; tx?: number; ty?: number },
     range: number,
   ): { x: number; y: number } {
     if (fx.tx === undefined || fx.ty === undefined) {
       return { x: fx.x + Math.cos(fx.facing) * range, y: fx.y + Math.sin(fx.facing) * range }
     }
     const dx = fx.tx - fx.x
     const dy = fx.ty - fx.y
     const d = Math.hypot(dx, dy)
     if (d <= range || d < 0.001) return { x: fx.tx, y: fx.ty }
     return { x: fx.x + (dx / d) * range, y: fx.y + (dy / d) * range }
   }
   ```

4. **`melee_box` 那一支（刀光弧）整段删除**，换成 `targeted` 的必中光带：
   ```ts
   /**
    * 锁定必中的普攻/技能表现：从施法者朝目标方向拉一道短光带到射程端，
    * 端点炸一个小闪。几何仍然现算自 AttackSpec —— range 变了光带就跟着变。
    */
   function playTargeted(scene: Phaser.Scene, fx: CastFx, range: number, tint: number): void {
     const g = scene.add.graphics().setDepth(depthOf(fx.y) + 1)
     const ex = fx.x + Math.cos(fx.facing) * range
     const ey = fx.y + Math.sin(fx.facing) * range
     g.lineStyle(5, tint, 0.85)
     g.lineBetween(fx.x, screenY(fx.y, 24), ex, screenY(ey, 24))
     g.fillStyle(0xffffff, 0.9)
     g.fillCircle(ex, screenY(ey, 24), 6)
     scene.tweens.add({
       targets: g, alpha: 0, duration: 160,
       onComplete: () => g.destroy(),
     })
   }
   ```

5. `playCastEffect` 的 switch：`case 'melee_box'` 换成
   ```ts
     case 'targeted':
       playTargeted(scene, fx, spec.range, CLASSES[fx.cls].tint)
       break
   ```

6. **所有画圆的地方换成投影版**：`self_aoe`、`ally_area`、`ground_aoe` 的爆炸圈与预警圈，`g.fillCircle(cx, cy, r)` → `fillWorldCircle(g, wx, wy, r)`，`g.strokeCircle` → `strokeWorldCircle`。世界里的圆在屏幕上必须是椭圆，画成正圆会与判定范围对不上——而「画的就是判定框本身」是这套特效的验收方式。

7. `drawCastTelegraphs` 里落点改成 `groundAoeLanding(pose, spec.range)`，预警圈用 `strokeWorldCircle`。

8. `flashHit` 不变（它改的是对象 tint）。`playDeathPuff` / `spawnProjectileTrail` / `playProjectileBurst` 收到的是世界坐标，内部把 `y` 换成 `screenY(y, 24)`，深度用 `depthOf(y)`。

9. 所有 `facing === 1 ? ... : ...` 的三元判断全部删除，改用 `Math.cos(facing)` / `Math.sin(facing)`。**这一条容易漏**：grep `facing ===` 确认为零。

- [ ] **Step 4: 确认编译面只剩 GameScene 一个文件报错**

```
npm run typecheck
```
预期：报错**只出现在 `client/scenes/GameScene.ts`**。若 `Sprites.ts` / `Backdrop.ts` / `Effects.ts` 还有报错，先修完再走。

再确认没漏掉朝向的三元判断：

```
grep -n "facing ===" client/render/Effects.ts
```
预期：无输出。

- [ ] **Step 5: 提交**

```bash
git add client/render
git commit -m "feat: 渲染层改伪 2.5D，三环地面与竖立障碍

drawPlatforms 的三种台面材质换成 drawObstacles 的三环材质，
Backdrop 的四层横版视差删掉（俯视角两轴都动，视差会像地面在滑）。
Effects 删掉刀光弧（锁定制没有扇形），换成必中光带；
所有判定圆改画椭圆——世界里的圆在屏幕上就是椭圆，
画成正圆会与判定范围对不上，而「画的就是判定框」是这套特效的验收方式。
狂炎涌落点改用 CastEvent 的 tx/ty，不再从 facing 反推。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 11: GameScene 接线 —— cutover 窗口在这里关闭

**这是关门的一步。结束时 `npm run typecheck` 与 `npm test` 必须全绿，红着不许往下走。**

`client/ui/Hud.ts` 与 `client/ui/ChatBox.ts` 里没有键位提示文字（已确认），所以 UI 层不用改。

**Files:**
- Modify: `client/scenes/GameScene.ts`

**Interfaces:**
- Consumes: 前十个 task 的全部产出
- Produces: 无新导出

- [ ] **Step 1: 换 import 与字段**

第 1-26 行的 import 块换成：

```ts
import Phaser from 'phaser'
import { CLASSES } from '../../shared/classes'
import {
  INPUT_SEND_MS, INTERP_DELAY_MS, MOB_H, MOB_R, MOB_W, PICKUP_RANGE,
  PLAYER_H, PLAYER_W, SIM_DT,
} from '../../shared/constants'
import { itemName } from '../../shared/items'
import { BAJUN_EAST, pathTo } from '../../shared/map'
import { MOBS } from '../../shared/mobs'
import type {
  DropNet, GameEvent, MobNet, PlayerNet, ProjNet, SelfNet, ServerMsg,
} from '../../shared/protocol'
import type {
  ClassId, Command, Input, PlayerState, ProjKind, SimAction, Waypoint,
} from '../../shared/types'
import { KEY, Keys } from '../input/Keys'
import { Mouse } from '../input/Mouse'
import { ChatBox } from '../ui/ChatBox'
import { InventoryPanel } from '../ui/Inventory'
import { Connection, serverUrl } from '../net/Connection'
import { Interpolator } from '../net/Interpolator'
import { Reconciler } from '../net/Reconciler'
import { drawBackdrop } from '../render/Backdrop'
import {
  drawHpBar, drawObstacles, makeBody, makeHpBar, makeLabel, makeShadow,
} from '../render/Sprites'
import { depthOf, screenY, Y_SCALE } from '../render/project'
import {
  drawCastTelegraphs, flashHit, playCastEffect, playDeathPuff, playProjectileBurst,
  projColor, spawnProjectileTrail, type CasterPose,
} from '../render/Effects'
import { Hud } from '../ui/Hud'
```

`RemoteView` 加阴影字段，并新增几个实例字段：

```ts
interface RemoteView {
  body: Phaser.GameObjects.Rectangle
  shadow: Phaser.GameObjects.Ellipse
  label: Phaser.GameObjects.Text
  bar: Phaser.GameObjects.Graphics
  /** 受击闪白后要还原成什么色 */
  tint: number
}
```

```ts
  private mouse = new Mouse()
  private myShadow!: Phaser.GameObjects.Ellipse
  /** 本帧待发的命令。一帧最多一条，被第一个子步消费 */
  private pendingCmd: Command | null = null
  /** 技能落点指示器是否激活（只有狂炎涌需要） */
  private aiming = false
  /** 本帧采样出的远端玩家与怪，供拾取、追击与渲染共用 */
  private latestRemotes: PlayerNet[] = []
  private latestMobs: MobNet[] = []
  /** 选中环与点击标记，一块常驻 Graphics 每帧重画 */
  private fxCursor!: Phaser.GameObjects.Graphics
  private clickMark: { x: number; y: number; until: number } | null = null
```

- [ ] **Step 2: 改 `create()`**

```ts
  create(): void {
    const map = BAJUN_EAST
    // 摄像机活在投影空间：纵向被压过 Y_SCALE，边界要跟着压
    this.cameras.main.setBounds(0, 0, map.width, map.height * Y_SCALE)
    drawBackdrop(this, map)
    drawObstacles(this, map)

    this.fxTelegraph = this.add.graphics().setDepth(-5)
    this.fxCursor = this.add.graphics().setDepth(-4)
    this.myShadow = makeShadow(this, PLAYER_R_VISUAL)
    this.myBody = makeBody(this, PLAYER_W, PLAYER_H, CLASSES[this.cls].tint)
    this.myLabel = makeLabel(this, this.nickname)
    this.myBar = makeHpBar(this, PLAYER_W)

    this.hud = new Hud(this, this.cls, this.nickname)
    this.bag = new InventoryPanel(this)

    this.keys.attach()
    this.mouse.attach(this)
    this.chat = new ChatBox((text) => this.conn.send({ t: 'chat', text }), this.keys)

    // ... Connection 部分不变，只在 onWelcome 里多清两处
```

`PLAYER_R_VISUAL` 就用 `PLAYER_W / 2`，在文件顶部加一行常量：

```ts
/** 阴影半径。用渲染宽度的一半，与身体对齐；碰撞半径 PLAYER_R 是模拟层的事 */
const PLAYER_R_VISUAL = PLAYER_W / 2
```

`onWelcome` 回调里追加两行（重连后指示器与点击标记都该清掉）：

```ts
        this.fxTelegraph.clear()
        this.fxCursor.clear()
        this.pendingCmd = null
        this.aiming = false
        this.clickMark = null
        this.latestMobs = []
        this.latestRemotes = []
```

`SHUTDOWN` 回调里加 `this.mouse.detach(this)`。

- [ ] **Step 3: 改 `applySnapshot` 与 `netToState`**

`applySnapshot` 里 `reconcile` 与 `predict` 都要多传 `targetPos`：

```ts
      const drift = this.recon.reconcile(mine, m.self, m.ackSeq, BAJUN_EAST, this.targetPos())
```

`netToState` 换成：

```ts
  private netToState(net: PlayerNet, self: SelfNet): PlayerState {
    const moveTarget = self.moveTarget ? { ...self.moveTarget } : null
    return {
      id: net.id, nickname: net.nickname, cls: net.cls,
      x: net.x, y: net.y, vx: net.vx, vy: net.vy,
      facing: net.facing,
      hp: net.hp, maxHp: net.maxHp, atk: CLASSES[net.cls].atk,
      level: net.level, exp: self.exp, wuzhu: self.wuzhu,
      hasSkill: self.hasSkill, inventory: self.inventory,
      moveTarget,
      // path 是派生状态、不进协议：重连或首次进场时按服务端的落点重算
      path: moveTarget ? pathTo(BAJUN_EAST, net.x, net.y, moveTarget.x, moveTarget.y) : [],
      targetId: self.targetId,
      castTarget: null,
      attackCd: self.attackCd, skillCd: self.skillCd,
      stun: net.stun, slow: net.slow, castRemain: self.castRemain,
      respawn: net.respawn, dead: net.dead, anim: net.anim,
    }
  }
```

- [ ] **Step 4: 新增鼠标与命令的三个方法**

```ts
  /** 锁定目标此刻在哪。客户端只有插值后的怪位置，误差上限见 StepCtx.targetPos 的注释 */
  private targetPos(): Waypoint | null {
    const id = this.recon.local.targetId
    if (!id) return null
    const m = this.latestMobs.find((e) => e.id === id)
    return m && !m.dead ? { x: m.x, y: m.y } : null
  }

  /** 世界坐标下离点击最近的怪。半径给 10px 余量，不然小怪很难点中 */
  private pickMob(wx: number, wy: number): string | null {
    let best: string | null = null
    let bestD = MOB_R + 10
    for (const m of this.latestMobs) {
      if (m.dead) continue
      const d = Math.hypot(m.x - wx, m.y - wy)
      if (d > bestD) continue
      bestD = d
      best = m.id
    }
    return best
  }

  /**
   * 把本帧的鼠标按下翻成一条命令。一帧只留最后一条——
   * 一个子步只能带一条命令，多的必然被覆盖，早丢早省事。
   */
  private handleMouse(): void {
    for (const press of this.mouse.consume()) {
      if (this.chat.isOpen) continue

      if (this.aiming) {
        // 指示器状态：左键确认落点，右键取消
        if (press.button === 'left') {
          this.pendingCmd = { type: 'cast', x: press.wx, y: press.wy }
        }
        this.aiming = false
        continue
      }

      if (press.button !== 'right') continue
      const id = this.pickMob(press.wx, press.wy)
      if (id) {
        this.pendingCmd = { type: 'attackTarget', id }
      } else {
        this.pendingCmd = { type: 'moveTo', x: press.wx, y: press.wy }
        this.clickMark = { x: press.wx, y: press.wy, until: performance.now() + 400 }
      }
    }
  }

  /** Q 键。需要落点的技能先进指示器，其余立即释放 */
  private pressSkill(): void {
    const p = this.recon.local
    if (!p.hasSkill) {
      this.notice('还没学会招式')
      return
    }
    if (CLASSES[p.cls].skill.kind === 'ground_aoe') {
      this.aiming = true
      return
    }
    this.pendingCmd = { type: 'cast' }
  }
```

- [ ] **Step 5: 改 `update()`**

关键是**先采样怪的插值，再跑子步**——`targetPos()` 与 `pickMob()` 都依赖 `latestMobs`，采样晚一步就会用上一帧的数据。

```ts
  update(time: number, delta: number): void {
    if (this.needsResync) return

    if (!this.chat.isOpen && this.keys.consumePress(KEY.chat)) this.chat.open()
    if (this.keys.consumePress(KEY.pickup)) this.tryPickup()
    if (this.keys.consumePress(KEY.bag)) this.bag.toggle()
    if (this.keys.consumePress(KEY.useMedicine)) this.useMedicine()
    if (this.keys.consumePress(KEY.skill)) this.pressSkill()
    if (this.keys.consumePress(KEY.stop)) this.pendingCmd = { type: 'stop' }

    // 先采样：下面的子步循环要用 latestMobs 解析追击目标的位置
    const now = performance.now()
    this.latestRemotes = this.interp.sample(now - INTERP_DELAY_MS)
    this.latestMobs = this.mobInterp.sample(now - INTERP_DELAY_MS)

    this.handleMouse()

    // 固定步长采样：与服务器的 SIM_DT 逐位一致，是预测能收敛的前提
    this.acc += delta / 1000
    let guard = 0
    while (this.acc >= SIM_DT && guard < 8) {
      // 一帧的命令只喂给第一个子步，其余子步 cmd 为 null
      const cmd = this.pendingCmd
      this.pendingCmd = null
      const input: Input = { seq: this.seq++, cmd }
      // 本地出招不等服务器回包，预测出动作就立刻播特效
      for (const a of this.recon.predict(input, BAJUN_EAST, this.targetPos())) {
        this.playLocalCast(a)
      }
      this.outbox.push(input)
      this.acc -= SIM_DT
      guard++
    }
    if (guard >= 8) this.acc = 0 // 页面切走后回来，丢弃积压而不是暴冲

    if (time - this.lastSendAt >= INPUT_SEND_MS && this.outbox.length > 0) {
      this.conn.send({ t: 'input', inputs: this.outbox })
      this.outbox = []
      this.lastSendAt = time
    }

    this.keys.clearPresses()
    this.renderSelf(delta)
    this.renderRemotes()
    this.renderMobs()
    this.renderProjectiles()
    this.renderDrops()
    this.renderBubbles()
    this.renderTelegraphs()
    this.renderCursor()

    if (this.lastSelf) {
      const p = this.recon.local
      this.hud.update({
        hp: p.hp, maxHp: p.maxHp, level: p.level,
        exp: this.lastSelf.exp, expNext: this.lastSelf.expNext,
        wuzhu: this.lastSelf.wuzhu, hasSkill: this.lastSelf.hasSkill,
        attackCd: p.attackCd, skillCd: p.skillCd, castRemain: p.castRemain,
      })
      this.bag.update(this.lastSelf.inventory, this.lastSelf.wuzhu)
    }
  }
```

`renderRemotes()` 不再返回数组（改用 `this.latestRemotes`），`renderBubbles()` / `renderTelegraphs()` 也从字段读，签名去掉参数。`applySnapshot` 里 `this.interp.push(...)` / `this.mobInterp.push(...)` 保持不变。

- [ ] **Step 6: 改各 render 方法的投影**

`renderSelf`：

```ts
    const x = p.x + this.offsetX
    const y = p.y + this.offsetY
    const sy = screenY(y)
    this.myShadow.setPosition(x, sy).setDepth(depthOf(y) - 1)
    this.myBody.setPosition(x, sy).setDepth(depthOf(y))
    this.myBody.setAlpha(p.dead ? 0.3 : 1)
    this.myShadow.setAlpha(p.dead ? 0.1 : 0.32)
    if (p.dead) {
      this.myLabel.setText(`${this.nickname}（${p.respawn.toFixed(1)}s 后复活）`)
    } else if (this.myLabel.text !== this.nickname) {
      this.myLabel.setText(this.nickname)
    }
    this.myLabel.setPosition(x, sy - PLAYER_H - 10).setDepth(depthOf(y) + 1)
    this.myBar.setDepth(depthOf(y) + 1)
    drawHpBar(this.myBar, x, sy - PLAYER_H - 6, p.hp / p.maxHp)
    this.cameras.main.centerOn(x, sy)
```

`renderRemotes` / `renderMobs`：同一套摆位，视图创建时多建一个 `makeShadow(this, PLAYER_W / 2)`（怪用 `MOB_W / 2`），销毁时记得 `view.shadow.destroy()`。血条与名字的 y 用 `screenY(net.y) - PLAYER_H - 6 / -10`（怪用 `MOB_H`）。

`renderDrops`：`view.box.setPosition(d.x, screenY(d.y))`，box 的 origin 改 `(0.5, 1)`，label 放 `screenY(d.y) - 18`，深度 `depthOf(d.y)`。

`renderProjectiles`：`setPosition(pr.x, screenY(pr.y, 24))`，深度 `depthOf(pr.y) + 2`。

`renderBubbles` 的 `posOf`：

```ts
    const posOf = (id: string): { x: number; y: number } | null => {
      if (id === this.myId) {
        const p = this.recon.local
        return { x: p.x, y: screenY(p.y) - PLAYER_H - 28 }
      }
      const r = this.latestRemotes.find((e) => e.id === id)
      return r ? { x: r.x, y: screenY(r.y) - PLAYER_H - 28 } : null
    }
```

`tryPickup` 去掉半宽：

```ts
  private tryPickup(): void {
    const p = this.recon.local
    let best: DropNet | null = null
    let bestD = PICKUP_RANGE
    for (const d of this.latestDrops) {
      const dist = Math.hypot(d.x - p.x, d.y - p.y)
      if (dist > bestD) continue
      bestD = dist
      best = d
    }
    if (best) this.conn.send({ t: 'pickup', dropId: best.id })
  }
```

`playLocalCast` 带上落点：

```ts
  private playLocalCast(a: SimAction): void {
    const p = this.recon.local
    if (p.dead) return
    const which: 'attack' | 'skill' = a.type === 'attack' ? 'attack' : 'skill'
    if (which === 'skill' && !p.hasSkill) return
    playCastEffect(this, {
      cls: p.cls, which, facing: p.facing,
      x: p.x + this.offsetX, y: p.y + this.offsetY,
      tx: a.type === 'attack' ? undefined : a.tx,
      ty: a.type === 'attack' ? undefined : a.ty,
    })
  }
```

`showEvent` 的 `cast` 分支不变（`playCastEffect(this, ev)`，`ev` 现在自带 `tx/ty`）。`floatText` 的 y 换成 `screenY(y) - 20`。`puffTarget` 传世界坐标给 `playDeathPuff`。

`renderTelegraphs` 用字段并带上本地落点：

```ts
  private renderTelegraphs(): void {
    const poses: CasterPose[] = []
    const me = this.recon.local
    if (!me.dead && me.castRemain > 0) {
      poses.push({
        cls: me.cls, facing: me.facing,
        x: me.x + this.offsetX, y: me.y + this.offsetY,
        tx: me.castTarget?.x, ty: me.castTarget?.y,
      })
    }
    // 远端玩家蓄气时拿不到落点（那是私有字段），退化成沿朝向的射程端点
    for (const net of this.latestRemotes) {
      if (net.dead || net.anim !== 'cast') continue
      poses.push({ cls: net.cls, x: net.x, y: net.y, facing: net.facing })
    }
    drawCastTelegraphs(this.fxTelegraph, poses, performance.now())
  }
```

新增 `renderCursor`：

```ts
  /** 选中目标的高亮环、点击落点标记、技能指示器 */
  private renderCursor(): void {
    const g = this.fxCursor
    g.clear()

    const id = this.recon.local.targetId
    if (id) {
      const m = this.latestMobs.find((e) => e.id === id)
      if (m && !m.dead) {
        g.lineStyle(2, 0xff6b5c, 0.9)
        g.strokeEllipse(m.x, screenY(m.y), MOB_R * 2.4, MOB_R * 2.4 * Y_SCALE)
      }
    }

    if (this.clickMark) {
      if (performance.now() > this.clickMark.until) {
        this.clickMark = null
      } else {
        g.lineStyle(2, 0x9ad8ff, 0.8)
        g.strokeEllipse(this.clickMark.x, screenY(this.clickMark.y), 26, 26 * Y_SCALE)
      }
    }

    if (this.aiming) {
      const p = this.recon.local
      const spec = CLASSES[p.cls].skill
      if (spec.kind === 'ground_aoe') {
        g.lineStyle(2, 0xffb35c, 0.55)
        g.strokeEllipse(p.x, screenY(p.y), spec.range * 2, spec.range * 2 * Y_SCALE)
      }
    }
  }
```

- [ ] **Step 7: 关门检查 —— 必须全绿**

```
npm run typecheck
npm test
```
预期：**两条都通过**。这是 cutover 窗口的关闭条件。

`npm test` 应当跑 15 个测试文件（原 19 个减去删掉的 `sim.jump`，加上新增的 `sim.pathfind` / `map` / `sim.move`）。

- [ ] **Step 8: 在浏览器里过一遍**

两个终端：

```
npm run dev:server
npm run dev:client
```

开两个浏览器窗口到 http://localhost:5173 ，逐条确认：

1. 右键点地能走过去，路径绕得过断墙与竹丛，不穿墙
2. 右键点怪能追上并持续普攻，选中环跟着怪走
3. `Q` 放技能：剑侍 / 豪杰 / 仙术士 立即释放，阴阳士先出指示圈、左键确认落点、右键取消
4. 技能范围圈是**椭圆**且与实际命中的怪对得上（画的就是判定框）
5. 两个窗口里对方的位置平滑，没有抖动或瞬移
6. `D` 用药、`C` 拾取、`F2` 背包、`Enter` 聊天照旧
7. 右键**不弹浏览器菜单**

- [ ] **Step 9: 提交**

```bash
git add client/scenes/GameScene.ts
git commit -m "feat: GameScene 接线，cutover 窗口关闭

先采样怪的插值再跑子步——targetPos 与 pickMob 都依赖它，
采样晚一步就会用上一帧的数据。一帧的命令只喂第一个子步。
netToState 按服务端的 moveTarget 重算 path（path 不进协议）。
新增选中环、点击标记与技能指示圈。

typecheck 与 npm test 恢复全绿。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 12: 端到端脚本与文档

`scripts/` 下 7 个 smoke 脚本加 `verify-deploy.mjs` 不在 `npm test` 里，得单独改。README 有两处与事实不符了。

**Files:**
- Modify: `scripts/smoke.mjs`、`smoke-skills.mjs`、`smoke-progress.mjs`、`smoke-loot.mjs`、`smoke-save.mjs`、`smoke-death.mjs`、`smoke-reconnect.mjs`、`verify-deploy.mjs`
- Modify: `README.md`

**Interfaces:**
- Consumes: 全部前置 task
- Produces: 无

- [ ] **Step 1: 改脚本的输入构造**

每个脚本里都有一个自建的 `hold(st, keys, ticks)` 或类似 helper。统一改成两个函数：

```js
/** 发一条命令，占一个子步 */
function send(st, cmd) {
  st.ws.send(JSON.stringify({ t: 'input', inputs: [{ seq: st.seq++, cmd }] }))
}

/** 空跑 n 个子步（cmd 为 null），让服务器把状态推进下去 */
function idle(st, n) {
  const batch = []
  for (let i = 0; i < n; i++) batch.push({ seq: st.seq++, cmd: null })
  st.ws.send(JSON.stringify({ t: 'input', inputs: batch }))
}
```

**注意 60 条上限**：`parseClientMsg` 的 `MAX_INPUTS_PER_MSG = 60` 没变，`idle(st, n)` 里 n > 60 要分批发。

逐脚本语义映射：

| 脚本 | 旧 | 新 |
|---|---|---|
| `smoke.mjs` | `hold(a, { left: true }, 2)` 验证同屏移动 | `send(a, { type: 'moveTo', x: 900, y: 1200 })` + `idle(a, 40)`，断言 b 收到的快照里 a 的 x 变小 |
| `smoke-skills.mjs` | `hold(js, { attack: true }, 8)` | 先 `send(js, { type: 'attackTarget', id: 'm1' })` 再 `idle(js, 120)`，让它走到位并出手；狂炎涌那段 `send(yys, { type: 'cast', x, y })` |
| `smoke-progress.mjs` | `hold({ attack: true }, 40)` 刷怪升级 | `send({ type: 'attackTarget', id })` + 长 `idle`（分批），怪死了要换下一个 id |
| `smoke-loot.mjs` / `smoke-death.mjs` / `smoke-save.mjs` | 同上模式 | 同上 |
| `smoke-reconnect.mjs` | `hold(c, { right: true }, 20)` | `send(c, { type: 'moveTo', x: 1600, y: 1200 })` + `idle(c, 40)`；重连后断言位置恢复 |
| `verify-deploy.mjs` | 每条都写死 `right: true` | `send(a, { type: 'moveTo', x: 1500, y: 1200 })` + `idle(a, 20)` |

`smoke-skills.mjs` 还有一处要留意：**`attackTarget` 之前必须确认那个怪存在且没死**，否则 `targeted` / `projectile` 两个原型直接 return，脚本会误判成"技能没生效"。用快照里的 `mobs` 挑一个 `dead === false` 的。

- [ ] **Step 2: 逐个跑通**

```
npx tsx scripts/smoke.mjs
npx tsx scripts/smoke-skills.mjs
npx tsx scripts/smoke-progress.mjs
npx tsx scripts/smoke-loot.mjs
npx tsx scripts/smoke-save.mjs
npx tsx scripts/smoke-death.mjs
npx tsx scripts/smoke-reconnect.mjs
```
预期：7 个全部通过。

- [ ] **Step 3: 改 README**

1. 标题与第一段：
   ```markdown
   # 巴郡东郊 —— 俯视角三国联机 Demo

   浏览器里多人联机的俯视角动作 demo，操作照 LoL / 王者荣耀那类：
   右键移动、右键点怪普攻、Q 放技能。一张地图（巴郡东郊，2400×2400 方形
   谷地，中心村出生、越往外怪越强）、4 个职业（剑侍 / 豪杰 / 阴阳士 /
   仙术士）、3 种怪（竹叶青 / 小猕猴 / 红貂）、打怪掉秘籍解锁技能。

   职业招式名、数值、怪物与物品仍取自《QQ三国》，但**操作方式不是原作的横版**。
   横版那一版停在 `2a6c30c`，转向的设计与理由见
   `docs/superpowers/specs/2026-08-20-topdown-moba-pivot-design.md`。
   ```

2. 「操作」一节整段换成：
   ```markdown
   ## 操作

   | 功能 | 操作 |
   |---|---|
   | 移动 | 右键点地 |
   | 普攻 | 右键点怪 —— 自动走进射程，之后按 CD 持续攻击 |
   | 技能 | `Q`（需先捡到本职业秘籍）。狂炎涌要选落点：按 Q 出指示圈，左键确认 / 右键取消 |
   | 停手 | `S` |
   | 金创药 | `D` |
   | 拾取 | `C` |
   | 背包 | `F2` |
   | 聊天 | Enter 发送，Esc 取消 |

   **普攻是锁定必中的。** 右键点中一只怪就锁定它，走进射程后自动按 CD 出手，
   不需要瞄准——和 LoL 一样。**技能仍然要瞄**：剑荡八荒是以自己为圆心的圆，
   狂炎涌要点落点，打空了就是打空了。

   横版那一版的说明是「没有 TAB 锁定目标，几何 hitbox 判定，朝向错了就砍空气」。
   转成 MOBA 操作等于把这条决定反过来了，代价与理由见设计文档第 1.1 节。
   ```

3. 「架构一句话」里把 `shared/sim.ts` 那段改成：
   ```markdown
   `shared/sim.ts` 与 `shared/pathfind.ts` 是整个设计的支点：两者都不引用任何
   环境 API，两端跑的是同一份实现。寻路是**整数网格 A***，代价、启发式、
   邻居顺序、开表打破平手全部整数化，所以服务端与客户端从同一组起终点算出
   逐格相同的路径——路径因此不用进协议。客户端另外为每个 seq 记一份
   path 快照，和解时以 ackSeq 那一刻的路径为基准，无丢包时纠偏距离恒为 0。
   ```

4. 「测试」一节的脚本清单加一行说明，并把 `npm test` 的描述改成「模拟层单测 + 寻路确定性 + 地图硬约束 + WebSocket 集成测试」。

5. 「美术素材」一节：`client/render/Sprites.ts` 仍是渲染层入口，但补一句投影：
   ```markdown
   渲染层集中在 `client/render/`，投影只有 `project.ts` 一处知道
   （`screen.y = world.y × 0.6 − height`），模拟层完全不认识它。
   ```

- [ ] **Step 4: 最终全量验收**

```
npm run typecheck
npm test
```
预期：全绿。

- [ ] **Step 5: 提交**

```bash
git add scripts README.md
git commit -m "test: 端到端脚本改命令输入，README 改成俯视角操作

7 个 smoke 脚本的 hold(按住某键) 换成 send(命令) + idle(空跑子步)。
attackTarget 之前必须从快照里挑一个活着的怪，否则 targeted 与
projectile 直接 return，会被误判成技能没生效。

README 第一行与「操作」整节重写，并如实写上「没有 TAB 锁定目标」
那条设计决定被反过来了。

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

## 收尾：spec 回写

实现全部完成后，把本计划「对 spec 的三处修正」+ Task 9 的第 4 处补充回写进
`docs/superpowers/specs/2026-08-20-topdown-moba-pivot-design.md`：

1. 第 4.5 节：输入流仍是每子步一条 `{ seq, cmd }`，不是稀疏命令流；`MAX_INPUTS_PER_SEC` 保持 90
2. 第 4.6 节 / 第 6 节：`moveTarget` / `targetId` 在 `SelfNet` 而非 `PlayerNet`
3. 第 4.6 节 / 第 12.1 节：客户端为每个 seq 记一份 path 快照，和解以 ackSeq 那一刻为基准；服务端落点与记账不符时按服务端落点重算（自愈）
4. 第 12.3 节：换成实测数字（LOS 早退 26.5%、A* 展开均值 233 / 最大 1847、400 次 17.4 ms），并划掉「`CELL` 32→48」这条不需要的缓解手段
5. 第 2 节表格里 `PATROL_OMEGA` 从 0.5 改 0.4，附理由（切向速度必须低于最慢的怪）
