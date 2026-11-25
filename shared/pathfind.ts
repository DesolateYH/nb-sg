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
  // 网格与端点都可能是外部输入（快照 / 手输坐标）：坏网格直接拒，
  // 小数端点不许进 cells 索引 —— 小数下标在 TypedArray 上静默读到 undefined，
  // 看起来只是「不可见」，实际是悄悄读了一个不存在的格子。
  if (!g || !Number.isFinite(g.w) || !Number.isFinite(g.h) || !g.cells
    || !Number.isInteger(ax) || !Number.isInteger(ay)
    || !Number.isInteger(bx) || !Number.isInteger(by)) return false
  if (!inBounds(g, ax, ay) || !inBounds(g, bx, by)) return false
  // 视线是「这两格之间有没有遮挡」，与谁写在前面无关。Bresenham 的平手
  // 规则在反向走时会挑另一条对角缝，同一对端点正反查询结果会不同
  // （4×4 穷举能抓出上万组）。先把端点规范到左上→右下，两端就走同一条线。
  if (bx < ax || (bx === ax && by < ay)) {
    const tx = ax; ax = bx; bx = tx
    const ty = ay; ay = by; by = ty
  }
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
 * 视线经过的格序列（含首尾），供地图叠线与面板读数用。
 * 与 lineOfSight 同一套整数 Bresenham 步进与端点规范：反向查询给出严格倒序，
 * 所以两端各算各的也画在同一条线上。坏输入给空数组，不产出半截序列。
 */
export function sightLineCells(
  g: Grid, ax: number, ay: number, bx: number, by: number,
): Cell[] {
  if (!g || !Number.isFinite(g.w) || !Number.isFinite(g.h) || !g.cells
    || !Number.isInteger(ax) || !Number.isInteger(ay)
    || !Number.isInteger(bx) || !Number.isInteger(by)
    || !inBounds(g, ax, ay) || !inBounds(g, bx, by)) return []
  const swapped = bx < ax || (bx === ax && by < ay)
  if (swapped) {
    const tx = ax; ax = bx; bx = tx
    const ty = ay; ay = by; by = ty
  }
  const cells: Cell[] = []
  let x = ax
  let y = ay
  const dx = Math.abs(bx - ax)
  const dy = Math.abs(by - ay)
  const sx = ax < bx ? 1 : -1
  const sy = ay < by ? 1 : -1
  let err = dx - dy
  // dx+dy+2 步足够走完整条线；上限只是防御，正常整数端点永不会触发。
  for (let guard = 0; guard <= dx + dy + 2; guard++) {
    cells.push({ cx: x, cy: y })
    if (x === bx && y === by) break
    const e2 = 2 * err
    if (e2 > -dy) { err -= dy; x += sx }
    if (e2 < dx) { err += dx; y += sy }
  }
  return swapped ? cells.reverse() : cells
}

/** 视线面板文案：格数与通视结论。坏输入给空串，不写「undefined 格」。 */
export function sightLineText(
  g: Grid, ax: number, ay: number, bx: number, by: number,
): string {
  const cells = sightLineCells(g, ax, ay, bx, by)
  if (cells.length === 0) return ''
  return `${cells.length}格 · ${lineOfSight(g, ax, ay, bx, by) ? '通视' : '受阻'}`
}

/**
 * 离 (cx, cy) 最近的可通行格。玩家点在墙上时用，是 LoL 的行为。
 * BFS 的邻居顺序与 aStar 相同，所以「最近的那一格」的选取也是确定的。
 */
/**
 * BFS 的标记位图与队列按 n 复用。点墙上（右键点建筑）是常见操作，原来每次
 * 都 new 一块 90000 字节的 seen；连点时这是纯垃圾。同步、不外泄，安全。
 */
interface BfsScratch {
  seen: Uint8Array
  queue: number[]
}
const bfsScratch = new Map<number, BfsScratch>()

function bfsScratchFor(n: number): BfsScratch {
  let s = bfsScratch.get(n)
  if (!s) {
    s = { seen: new Uint8Array(n), queue: [] }
    bfsScratch.set(n, s)
  }
  return s
}

export function nearestWalkable(g: Grid, cx: number, cy: number): Cell | null {
  // 世界坐标换算过来的坐标可能是小数，但这里全程按整数格下标算：
  // cy*w+cx 一旦是小数，Uint8Array 的 seen 记不住它（读写都成 no-op），
  // seen 形同虚设会让 BFS 把同一片格子反复入队（队列无限增长、函数不返回），
  // 或者干脆把小数坐标当格子直接返回。先落到整数格。
  cx = Math.floor(cx)
  cy = Math.floor(cy)
  if (!inBounds(g, cx, cy)) return null
  if (walkable(g, cx, cy)) return { cx, cy }
  const { seen, queue } = bfsScratchFor(g.w * g.h)
  seen.fill(0)
  queue.length = 0
  const start = cy * g.w + cx
  queue.push(start)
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

/**
 * A* 的三块临时数组按 n 复用。原实现每次调用都 new 三块 n 长的 typed array，
 * 而 9600 地图的 n = 300×300 = 90000（约 1MB/次）——右键连点移动时这是
 * 每帧都在制造垃圾。A* 是同步的、也不会把这三块数组交给外部，所以模块级
 * scratch 安全；每次调用前 fill 清零，结果与每次新建完全相同。
 */
interface AStarScratch {
  gScore: Int32Array
  came: Int32Array
  closed: Uint8Array
}
const astarScratch = new Map<number, AStarScratch>()

function scratchFor(n: number): AStarScratch {
  let s = astarScratch.get(n)
  if (!s) {
    s = { gScore: new Int32Array(n), came: new Int32Array(n), closed: new Uint8Array(n) }
    astarScratch.set(n, s)
  }
  return s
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
  const scratch = scratchFor(n)
  const { gScore, came, closed } = scratch
  gScore.fill(-1)
  came.fill(-1)
  closed.fill(0)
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

/**
 * R5 视线审计：单点可注入敌意网格自证，整域穷举 3×3 全布局。
 * 与 gateNetwork / tradeRoutes 的审计同一口径 —— 纯读取、清单可复现。
 */
export interface SightPairAudit {
  symmetric: boolean
  reversible: boolean
  deterministic: boolean
}

export function auditSightPair(
  g: Grid, ax: number, ay: number, bx: number, by: number,
): SightPairAudit {
  const forward = lineOfSight(g, ax, ay, bx, by)
  const reverse = lineOfSight(g, bx, by, ax, ay)
  const cells = sightLineCells(g, ax, ay, bx, by)
  const back = sightLineCells(g, bx, by, ax, ay)
  return {
    symmetric: forward === reverse,
    reversible: JSON.stringify(cells) === JSON.stringify([...back].reverse()),
    deterministic: forward === lineOfSight(g, ax, ay, bx, by)
      && reverse === lineOfSight(g, bx, by, ax, ay),
  }
}

export interface SightAudit {
  ok: boolean
  problems: string[]
  checked: number
  asymmetric: number
  badSequence: number
  deterministic: boolean
}

/** 整域审计：所有 3×3 布局上端点对称、格序列可倒、读数确定。 */
export function auditLineOfSight(): SightAudit {
  const problems: string[] = []
  let checked = 0
  let asymmetric = 0
  let badSequence = 0
  let deterministic = true
  for (let mask = 0; mask < 1 << 9; mask++) {
    const g: Grid = {
      w: 3, h: 3,
      cells: Uint8Array.from({ length: 9 }, (_, i) => (mask >> i) & 1),
    }
    for (let a = 0; a < 9; a++) {
      for (let b = 0; b < 9; b++) {
        const ax = a % 3; const ay = Math.floor(a / 3)
        const bx = b % 3; const by = Math.floor(b / 3)
        const one = auditSightPair(g, ax, ay, bx, by)
        if (!one.symmetric) asymmetric++
        if (!one.reversible) badSequence++
        if (!one.deterministic) deterministic = false
        const cells = sightLineCells(g, ax, ay, bx, by)
        if (cells.length === 0 || cells[0].cx !== ax || cells[0].cy !== ay
          || cells.at(-1)!.cx !== bx || cells.at(-1)!.cy !== by) badSequence++
        checked++
      }
    }
  }
  if (asymmetric > 0) problems.push(`${asymmetric} 组端点正反不一致`)
  if (badSequence > 0) problems.push(`${badSequence} 组格序列不可倒或端点不符`)
  if (!deterministic) problems.push('读数不确定')
  return {
    ok: problems.length === 0,
    problems,
    checked,
    asymmetric,
    badSequence,
    deterministic,
  }
}
