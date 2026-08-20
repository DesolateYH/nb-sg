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
 *   - **任何障碍的表面到任一刷怪点的距离要留到 190 以上。** 连续判定只需要
 *     120（巡逻半径）+ 18（怪半径）= 138，但 sim.settle 认的是 walkGrid——
 *     按 PLAYER_R=16 膨胀再量化到 32px 格，格子碰到一角就整格作废。
 *     余量算下来是 120 + 16 + 45（格对角）≈ 181，取 190 留点富裕。
 *     差了这一截的后果是怪原地抽搐，见 tests/map.test.ts 硬约束 2 的第二条。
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
    { shape: 'circle', x: 1012, y: 1016, r: 44 },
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
