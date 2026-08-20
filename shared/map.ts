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

/**
 * 地带边界的半径：标称半径乘一个只跟**方位角**有关的系数。
 * 三个不同频率的正弦叠起来，把同心圆掰成瓣状——完美的同心圆俯视下读起来
 * 像个靶心，这是掰弯它最省事的办法：纯函数、无噪声表、两端算出来完全一致。
 *
 * 三个环共用同一个系数，所以它们**永远不会互相穿插**：内外半径同比缩放，
 * 内环在任何方位都在中环里面。想改地带形状只动这里，渲染层的地面轮廓
 * 走 ringBoundary，是同一个函数，改完自动跟着变。
 *
 * 振幅上限是 0.15 + 0.07 + 0.04 = 26%，调大之前先看 RING_MID 的注释。
 */
export function ringRadiusAt(base: number, angle: number): number {
  return base * (1
    + 0.15 * Math.sin(angle * 3 + 0.6)
    + 0.07 * Math.sin(angle * 5 - 1.9)
    + 0.04 * Math.sin(angle * 8 + 2.4))
}

export function ringAt(x: number, y: number): Terrain {
  const dx = x - CENTER_X
  const dy = y - CENTER_Y
  const d = Math.hypot(dx, dy)
  const a = Math.atan2(dy, dx)
  if (d < ringRadiusAt(RING_INNER, a)) return 'bamboo'
  if (d < ringRadiusAt(RING_MID, a)) return 'creek'
  return 'ruins'
}

/**
 * 某条地带边界的闭合多边形，给渲染层填地面用。
 * 渲染层**必须**走这个而不是自己画椭圆——否则地面的色块边界会和
 * ringAt 判定的边界错开，走到「看着还是竹林、地被物却已经是溪谷」的地方。
 */
export function ringBoundary(base: number, steps = 128): Waypoint[] {
  const pts: Waypoint[] = []
  for (let i = 0; i < steps; i++) {
    const a = (Math.PI * 2 * i) / steps
    const r = ringRadiusAt(base, a)
    pts.push({ x: CENTER_X + Math.cos(a) * r, y: CENTER_Y + Math.sin(a) * r })
  }
  return pts
}

/**
 * 巴郡东郊 —— 俯视角方形谷地，中心村出生，越往外怪越强。
 *
 * 这套坐标是**实测验证过**的，满足 tests/map.test.ts 的三条硬约束：
 *   1. 从中心村泛洪可达全部 8 个刷怪点，而且可达格数 = 全部可通行格数（零孤岛）
 *   2. 每个刷怪点半径 120 的巡逻圆全程不撞障碍、不出图
 *   3. 每个刷怪点的 ringAt 与它的怪种对应
 * 量级：障碍占 1080 / 5625 格（19.2%）。
 *
 * 这套坐标不是手摆的，是离线跑生成器算出来的：地带边界不规则之后，
 * 「哪个坐标属于哪一带」已经不能靠肉眼估，手摆的地标十有八九会落错带。
 * 生成器负责按地带定位、按刷怪点净空推挤、按泛洪填平孤岛，跑通再输出字面量。
 * 静态字面量的好处是可 review、可 diff、启动零开销。
 *
 * 改坐标的注意事项：
 *   - **任何障碍的表面到任一刷怪点的距离要留到 190 以上。** 连续判定只需要
 *     120（巡逻半径）+ 18（怪半径）= 138，但 sim.settle 认的是 walkGrid——
 *     按 PLAYER_R=16 膨胀再量化到 32px 格，格子碰到一角就整格作废。
 *     余量算下来是 120 + 16 + 45（格对角）≈ 181，取 190 留点富裕。
 *     差了这一截的后果是怪原地抽搐，见 tests/map.test.ts 硬约束 2 的第二条。
 *   - **障碍的材质是按它自己的中心查 ringAt 得来的**（见 Sprites.drawObstacles）。
 *     挪一个障碍可能把它挪出所属地带，溪水就会被画成断墙。
 *   - 中心村是六段长短不一的院墙而不是四个对称角块，缺口开在几个不对齐的
 *     方位——四面对称留口子一眼就看出是摆出来的。
 *   - **出生点的四个正方向 300 px 内、按 walkGrid 判定必须没有废格。**
 *     一出生就有两个方向贴着墙手感很差，而且 tests/sim.move.test.ts 与
 *     sim.respawn.test.ts 里「往某个方向走一段」的用例会直接挂。
 *     注意要按**网格**判而不是按连续判：障碍只要探进格子 2 px 整格就废，
 *     连续判定看着还有十几 px 余量，寻路却已经在绕路了。
 */
export const BAJUN_EAST: MapDef = {
  id: 'bajun_east',
  name: '巴郡东郊',
  width: MAP_W,
  height: MAP_H,
  spawnX: CENTER_X,
  spawnY: CENTER_Y,
  obstacles: [
    // ── 中心村：不规则院落，南 / 东北 / 西各留一个口子 ──────────
    { shape: 'rect', x: 1024, y: 1030, w: 120, h: 74 },
    { shape: 'rect', x: 1024, y: 1240, w: 64, h: 130 },
    { shape: 'rect', x: 1262, y: 1016, w: 78, h: 96 },
    { shape: 'rect', x: 1300, y: 1240, w: 56, h: 76 },
    { shape: 'rect', x: 1240, y: 1290, w: 140, h: 58 },
    { shape: 'rect', x: 1090, y: 1300, w: 74, h: 70 },

    // ── 内环 竹林：西南连成一片，东北稀疏，丛径 30~53 不等 ──────
    { shape: 'circle', x: 869, y: 1511, r: 43 },
    { shape: 'circle', x: 856, y: 1511, r: 37 },
    { shape: 'circle', x: 811, y: 1532, r: 42 },
    { shape: 'circle', x: 960, y: 1520, r: 41 },
    { shape: 'circle', x: 895, y: 1587, r: 47 },
    { shape: 'circle', x: 1018, y: 1514, r: 41 },
    { shape: 'circle', x: 836, y: 1075, r: 35 },
    { shape: 'circle', x: 1563, y: 1202, r: 39 },
    { shape: 'circle', x: 1616, y: 1190, r: 35 },
    { shape: 'circle', x: 1399, y: 775, r: 40 },
    { shape: 'circle', x: 1180, y: 760, r: 32 },
    { shape: 'circle', x: 1690, y: 1320, r: 53 },
    { shape: 'circle', x: 900, y: 880, r: 40 },
    { shape: 'circle', x: 1620, y: 1480, r: 46 },

    // ── 中环 溪流：一段弧形水道，中间留浅滩（过得去，切不断地图）──
    { shape: 'rect', x: 492, y: 946, w: 246, h: 36 },
    { shape: 'rect', x: 588, y: 849, w: 177, h: 41 },
    { shape: 'rect', x: 552, y: 874, w: 237, h: 37 },
    { shape: 'rect', x: 933, y: 258, w: 43, h: 238 },
    { shape: 'rect', x: 1264, y: 414, w: 36, h: 172 },
    { shape: 'rect', x: 1367, y: 498, w: 42, h: 198 },
    { shape: 'rect', x: 1480, y: 536, w: 42, h: 195 },
    { shape: 'rect', x: 1614, y: 570, w: 37, h: 180 },
    { shape: 'rect', x: 1646, y: 719, w: 172, h: 47 },
    { shape: 'rect', x: 1728, y: 823, w: 205, h: 36 },
    // 支流三段，方位与主溪无关
    { shape: 'rect', x: 1482, y: 1674, w: 42, h: 190 },
    { shape: 'rect', x: 1164, y: 1767, w: 42, h: 160 },
    { shape: 'rect', x: 448, y: 1722, w: 210, h: 42 },

    // ── 卵石 / 荒石 ─────────────────────────────────────────────
    { shape: 'circle', x: 1939, y: 1883, r: 38 },
    { shape: 'circle', x: 1717, y: 1824, r: 30 },
    { shape: 'circle', x: 1789, y: 882, r: 33 },
    { shape: 'circle', x: 1482, y: 1751, r: 35 },
    { shape: 'circle', x: 505, y: 1410, r: 24 },
    { shape: 'circle', x: 1786, y: 1555, r: 35 },
    { shape: 'circle', x: 1435, y: 656, r: 35 },
    { shape: 'circle', x: 1560, y: 659, r: 29 },
    { shape: 'circle', x: 665, y: 2058, r: 37 },
    { shape: 'circle', x: 617, y: 500, r: 29 },
    { shape: 'circle', x: 1976, y: 698, r: 52 },
    { shape: 'circle', x: 386, y: 914, r: 36 },
    { shape: 'circle', x: 1472, y: 337, r: 49 },
    { shape: 'circle', x: 1734, y: 2029, r: 46 },
    { shape: 'circle', x: 348, y: 493, r: 30 },
    { shape: 'circle', x: 2023, y: 821, r: 38 },
    { shape: 'circle', x: 341, y: 1962, r: 41 },
    { shape: 'circle', x: 239, y: 1752, r: 43 },

    // ── 地标：沿古迹带切向铺开的城墙残段，中间留城门豁口 ────────
    // 只在这一个方位有，故意不对称。古迹带在轴向上被图边挤得很窄，
    // 所以墙顺着**切向**铺，径向只占 42 px。
    { shape: 'rect', x: 1711, y: 1991, w: 158, h: 42 },
    { shape: 'rect', x: 1623, y: 2057, w: 167, h: 42 },
    { shape: 'rect', x: 1512, y: 2086, w: 183, h: 42 },
    { shape: 'rect', x: 1327, y: 2171, w: 168, h: 42 },
    { shape: 'rect', x: 1205, y: 2166, w: 198, h: 42 },
    { shape: 'rect', x: 1105, y: 2183, w: 190, h: 42 },
    { shape: 'circle', x: 1633, y: 2105, r: 38 },
    { shape: 'circle', x: 1382, y: 2187, r: 38 },

    // ── 外环 古迹：零散残墙 ─────────────────────────────────────
    { shape: 'rect', x: 1782, y: 1893, w: 40, h: 271 },
    { shape: 'rect', x: 547, y: 307, w: 215, h: 40 },
    { shape: 'rect', x: 1610, y: 331, w: 40, h: 190 },
    { shape: 'rect', x: 1260, y: 2068, w: 193, h: 40 },

    // ── 填平墙角孤岛的碎石 ──────────────────────────────────────
    // 少了这两块，泛洪就有两个格子到不了，硬约束 1 直接挂。
    // 填平比删障碍好：删掉的往往正是上面那些手挑的地标。
    { shape: 'rect', x: 1600, y: 1248, w: 32, h: 32 },
    { shape: 'rect', x: 1856, y: 1920, w: 32, h: 32 },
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
