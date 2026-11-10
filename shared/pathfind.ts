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
  // 热路径：先越界短路，再读数组，避免 inBounds 的额外调用开销
  if (cx < 0 || cy < 0 || cx >= g.w || cy >= g.h) return false
  return g.cells[cy * g.w + cx] === 1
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

  reset(): void {
    this.fs.length = 0
    this.vs.length = 0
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
  if (ax < 0 || ay < 0 || ax >= g.w || ay >= g.h || bx < 0 || by < 0 || bx >= g.w || by >= g.h) return false
  const cells = g.cells
  const gw = g.w
  let x = ax
  let y = ay
  const dx = Math.abs(bx - ax)
  const dy = Math.abs(by - ay)
  const sx = ax < bx ? 1 : -1
  const sy = ay < by ? 1 : -1
  let err = dx - dy
  for (;;) {
    if (cells[y * gw + x] !== 1) return false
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
    if (mx && my) {
      const ox = x + sx
      const oy = y + sy
      if (ox < 0 || ox >= gw || y < 0 || y >= g.h || cells[y * gw + ox] !== 1) return false
      if (x < 0 || x >= gw || oy < 0 || oy >= g.h || cells[oy * gw + x] !== 1) return false
    }
    if (mx) x += sx
    if (my) y += sy
  }
}

/**
 * 离 (cx, cy) 最近的可通行格。玩家点在墙上时用，是 LoL 的行为。
 * BFS 的邻居顺序与 aStar 相同，所以「最近的那一格」的选取也是确定的。
 */
const nearestSeenCache = new Map<number, Uint8Array>()

export function nearestWalkable(g: Grid, cx: number, cy: number): Cell | null {
  if (cx < 0 || cy < 0 || cx >= g.w || cy >= g.h) return null
  if (g.cells[cy * g.w + cx] === 1) return { cx, cy }
  const n = g.w * g.h
  let seen = nearestSeenCache.get(n)
  if (!seen) { seen = new Uint8Array(n); nearestSeenCache.set(n, seen) }
  seen.fill(0)
  const start = cy * g.w + cx
  const queue = [start]
  seen[start] = 1
  const cells = g.cells
  const gw = g.w
  const gh = g.h
  for (let head = 0; head < queue.length; head++) {
    const cur = queue[head]
    const x = cur % gw
    const y = (cur - x) / gw | 0
    for (let k = 0; k < 8; k++) {
      const nx = x + NEIGHBOR_DX[k]
      const ny = y + NEIGHBOR_DY[k]
      if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue
      const ni = ny * gw + nx
      if (seen[ni]) continue
      seen[ni] = 1
      if (cells[ni] === 1) return { cx: nx, cy: ny }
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
const gScoreCache = new Map<number, Int32Array>()
const cameCache = new Map<number, Int32Array>()
const closedCache = new Map<number, Uint8Array>()

const sharedOpenHeap = new OpenHeap()

export function aStar(
  g: Grid, sx: number, sy: number, tx: number, ty: number,
): Cell[] {
  if (!walkable(g, sx, sy) || !walkable(g, tx, ty)) return []
  if (sx === tx && sy === ty) return []

  const n = g.w * g.h
  // 复用类型化数组，避免每次寻路都分配 + GC；按尺寸缓存，尺寸不变时零分配。
  let gScore = gScoreCache.get(n)
  if (!gScore) { gScore = new Int32Array(n); gScoreCache.set(n, gScore) }
  let came = cameCache.get(n)
  if (!came) { came = new Int32Array(n); cameCache.set(n, came) }
  let closed = closedCache.get(n)
  if (!closed) { closed = new Uint8Array(n); closedCache.set(n, closed) }
  gScore.fill(-1)
  came.fill(-1)
  closed.fill(0)
  const start = sy * g.w + sx
  const goal = ty * g.w + tx

  gScore[start] = 0
  const open = sharedOpenHeap
  open.reset()
  // heuristic inline: 14*min + 10*(max-min)
  const h0dx = Math.abs(sx - tx); const h0dy = Math.abs(sy - ty); const h0m = h0dx < h0dy ? h0dx : h0dy
  open.push(14 * h0m + 10 * (Math.max(h0dx, h0dy) - h0m), start)

  const cells = g.cells
  const gw = g.w
  const gh = g.h
  while (open.size > 0) {
    const cur = open.pop()
    if (closed[cur]) continue
    closed[cur] = 1
    if (cur === goal) return rebuild(came, start, goal, gw)

    const cx = cur % gw
    const cy = (cur - cx) / gw | 0
    const curG = gScore[cur]
    for (let k = 0; k < 8; k++) {
      const nx = cx + NEIGHBOR_DX[k]
      const ny = cy + NEIGHBOR_DY[k]
      if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue
      const ni = ny * gw + nx
      if (cells[ni] !== 1) continue
      const isDiag = (k & 1) === 1
      // 禁止斜穿墙角：两个相邻正交格都得空着
      if (isDiag) {
        if (cells[ny * gw + cx] !== 1 || cells[cy * gw + nx] !== 1) continue
      }
      if (closed[ni]) continue
      const step = isDiag ? 14 : 10
      const next = curG + step
      if (gScore[ni] >= 0 && next >= gScore[ni]) continue
      gScore[ni] = next
      came[ni] = cur
      const nhx = nx > tx ? nx - tx : tx - nx
      const nhy = ny > ty ? ny - ty : ty - ny
      const nhm = nhx < nhy ? nhx : nhy
      open.push(next + 14 * nhm + 10 * (nhx > nhy ? nhx - nhm : nhy - nhm), ni)
    }
  }
  return []
}
