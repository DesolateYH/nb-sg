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
 * 巴郡东郊 —— 俯视角方形谷地（4800 × 4800），中心村出生，越往外怪越强。
 *
 * 这套坐标是**实测验证过**的，满足 tests/map.test.ts 的三条硬约束：
 *   1. 从中心村泛洪可达全部刷怪点，而且可达格数 = 全部可通行格数（零孤岛）
 *   2. 每个刷怪点半径 120 的巡逻圆全程不撞障碍、不出图
 *   3. 每个刷怪点的 ringAt 与它的怪种对应
 * 量级：235 个障碍挡住 3836 / 22500 格（17.0%）。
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
    // ── 中心村：不规则院落，南 / 东北 / 西各留一个口子 ──
    { shape: 'rect', x: 2224, y: 2230, w: 120, h: 74 },
    { shape: 'rect', x: 2224, y: 2456, w: 64, h: 130 },
    { shape: 'rect', x: 2462, y: 2216, w: 78, h: 96 },
    { shape: 'rect', x: 2500, y: 2456, w: 56, h: 76 },
    { shape: 'rect', x: 2456, y: 2490, w: 140, h: 58 },
    { shape: 'rect', x: 2290, y: 2500, w: 74, h: 70 },
    // ── 内环 竹林：西南密、东北疏，丛径 30~58 不等 ──
    { shape: 'circle', x: 1660, y: 2880, r: 43 },
    { shape: 'circle', x: 1603, y: 2796, r: 37 },
    { shape: 'circle', x: 1650, y: 2981, r: 50 },
    { shape: 'circle', x: 1913, y: 3055, r: 41 },
    { shape: 'circle', x: 1789, y: 3173, r: 47 },
    { shape: 'circle', x: 2041, y: 3079, r: 41 },
    { shape: 'circle', x: 1436, y: 2343, r: 54 },
    { shape: 'circle', x: 1585, y: 2373, r: 35 },
    { shape: 'circle', x: 1491, y: 2289, r: 54 },
    { shape: 'circle', x: 3120, y: 2240, r: 39 },
    { shape: 'circle', x: 3218, y: 2329, r: 35 },
    { shape: 'circle', x: 2940, y: 1720, r: 40 },
    { shape: 'circle', x: 2512, y: 1459, r: 32 },
    { shape: 'circle', x: 3380, y: 2640, r: 53 },
    { shape: 'circle', x: 1800, y: 1760, r: 40 },
    { shape: 'circle', x: 2745, y: 3148, r: 37 },
    { shape: 'circle', x: 3240, y: 2960, r: 46 },
    { shape: 'circle', x: 2540, y: 2016, r: 57 },
    { shape: 'circle', x: 2479, y: 1968, r: 43 },
    { shape: 'circle', x: 2595, y: 1972, r: 28 },
    { shape: 'circle', x: 3131, y: 2156, r: 32 },
    { shape: 'circle', x: 3073, y: 2164, r: 41 },
    { shape: 'circle', x: 2973, y: 2941, r: 31 },
    { shape: 'circle', x: 3025, y: 2925, r: 51 },
    { shape: 'circle', x: 3014, y: 2936, r: 38 },
    { shape: 'circle', x: 2337, y: 2879, r: 48 },
    { shape: 'circle', x: 1897, y: 3346, r: 29 },
    { shape: 'circle', x: 2127, y: 1381, r: 36 },
    { shape: 'circle', x: 2099, y: 1388, r: 50 },
    { shape: 'circle', x: 2059, y: 1472, r: 36 },
    { shape: 'circle', x: 1954, y: 2075, r: 32 },
    { shape: 'circle', x: 1687, y: 2338, r: 52 },
    { shape: 'circle', x: 1711, y: 2269, r: 49 },
    { shape: 'circle', x: 2120, y: 2613, r: 43 },
    { shape: 'circle', x: 2058, y: 2603, r: 36 },
    { shape: 'circle', x: 2534, y: 2251, r: 38 },
    { shape: 'circle', x: 2852, y: 1677, r: 50 },
    { shape: 'circle', x: 2785, y: 1744, r: 44 },
    { shape: 'circle', x: 2838, y: 1614, r: 40 },
    { shape: 'circle', x: 2831, y: 2151, r: 37 },
    { shape: 'circle', x: 2883, y: 2098, r: 40 },
    { shape: 'circle', x: 3411, y: 2701, r: 50 },
    { shape: 'circle', x: 3434, y: 2590, r: 57 },
    { shape: 'circle', x: 3293, y: 2754, r: 33 },
    { shape: 'circle', x: 2752, y: 2715, r: 42 },
    { shape: 'circle', x: 2821, y: 2837, r: 57 },
    { shape: 'circle', x: 2754, y: 2900, r: 41 },
    { shape: 'circle', x: 2351, y: 2854, r: 52 },
    { shape: 'circle', x: 2671, y: 3223, r: 38 },
    { shape: 'circle', x: 2282, y: 2764, r: 45 },
    { shape: 'circle', x: 2338, y: 2790, r: 47 },
    { shape: 'circle', x: 1882, y: 3022, r: 29 },
    { shape: 'circle', x: 1838, y: 3120, r: 46 },
    { shape: 'circle', x: 1518, y: 2811, r: 30 },
    { shape: 'circle', x: 1570, y: 2836, r: 53 },
    { shape: 'circle', x: 1486, y: 2877, r: 54 },
    { shape: 'circle', x: 2190, y: 2037, r: 32 },
    { shape: 'circle', x: 2149, y: 2046, r: 33 },
    { shape: 'circle', x: 1666, y: 2133, r: 36 },
    { shape: 'circle', x: 1713, y: 2184, r: 44 },
    { shape: 'circle', x: 1603, y: 2181, r: 32 },
    { shape: 'circle', x: 1899, y: 1917, r: 34 },
    { shape: 'circle', x: 1841, y: 1864, r: 51 },
    { shape: 'circle', x: 2492, y: 1696, r: 46 },
    { shape: 'circle', x: 2407, y: 1773, r: 51 },
    { shape: 'circle', x: 2423, y: 1769, r: 55 },
    { shape: 'circle', x: 3095, y: 2302, r: 54 },
    { shape: 'circle', x: 2603, y: 2659, r: 29 },
    { shape: 'circle', x: 2459, y: 3245, r: 42 },
    // ── 中环 溪流：西北蜿蜒到东南的一段弧，中间留浅滩 ──
    { shape: 'rect', x: 1109, y: 1904, w: 244, h: 48 },
    { shape: 'rect', x: 1165, y: 1782, w: 190, h: 46 },
    { shape: 'rect', x: 1168, y: 1652, w: 237, h: 43 },
    { shape: 'rect', x: 1227, y: 1519, w: 202, h: 45 },
    { shape: 'rect', x: 1214, y: 1438, w: 248, h: 38 },
    { shape: 'rect', x: 1353, y: 1248, w: 41, h: 169 },
    { shape: 'rect', x: 1508, y: 871, w: 44, h: 221 },
    { shape: 'rect', x: 1700, y: 875, w: 47, h: 246 },
    { shape: 'rect', x: 1767, y: 904, w: 40, h: 168 },
    { shape: 'rect', x: 2347, y: 751, w: 41, h: 210 },
    { shape: 'rect', x: 2489, y: 829, w: 42, h: 245 },
    { shape: 'rect', x: 2613, y: 943, w: 41, h: 247 },
    { shape: 'rect', x: 2680, y: 1110, w: 47, h: 238 },
    { shape: 'rect', x: 2822, y: 1169, w: 46, h: 242 },
    { shape: 'rect', x: 2948, y: 1183, w: 44, h: 161 },
    { shape: 'rect', x: 3088, y: 1155, w: 34, h: 249 },
    { shape: 'rect', x: 3224, y: 1194, w: 36, h: 236 },
    { shape: 'rect', x: 3342, y: 1269, w: 45, h: 217 },
    { shape: 'rect', x: 3372, y: 1455, w: 172, h: 41 },
    { shape: 'rect', x: 3430, y: 1575, w: 196, h: 36 },
    { shape: 'rect', x: 3476, y: 1696, w: 224, h: 36 },
    { shape: 'rect', x: 3064, y: 3488, w: 42, h: 190 },
    { shape: 'rect', x: 2231, y: 3726, w: 42, h: 160 },
    { shape: 'rect', x: 1001, y: 3465, w: 210, h: 42 },
    { shape: 'rect', x: 3834, y: 2309, w: 230, h: 42 },
    { shape: 'rect', x: 2444, y: 451, w: 42, h: 180 },
    { shape: 'rect', x: 799, y: 2484, w: 200, h: 42 },
    { shape: 'rect', x: 4095, y: 3325, w: 170, h: 42 },
    // ── 卵石 / 荒石 ──
    { shape: 'circle', x: 3306, y: 1335, r: 29 },
    { shape: 'circle', x: 2494, y: 3898, r: 26 },
    { shape: 'circle', x: 2533, y: 3493, r: 29 },
    { shape: 'circle', x: 1549, y: 718, r: 27 },
    { shape: 'circle', x: 3967, y: 2474, r: 38 },
    { shape: 'circle', x: 3766, y: 2691, r: 33 },
    { shape: 'circle', x: 3497, y: 1812, r: 36 },
    { shape: 'circle', x: 2124, y: 519, r: 37 },
    { shape: 'circle', x: 1138, y: 3004, r: 32 },
    { shape: 'circle', x: 1796, y: 1170, r: 33 },
    { shape: 'circle', x: 1699, y: 3672, r: 41 },
    { shape: 'circle', x: 2096, y: 3675, r: 32 },
    { shape: 'circle', x: 1554, y: 1530, r: 41 },
    { shape: 'circle', x: 2463, y: 825, r: 38 },
    { shape: 'circle', x: 1417, y: 3432, r: 31 },
    { shape: 'circle', x: 1169, y: 1879, r: 25 },
    { shape: 'circle', x: 3927, y: 1844, r: 39 },
    { shape: 'circle', x: 3281, y: 3387, r: 38 },
    { shape: 'circle', x: 4028, y: 2259, r: 40 },
    { shape: 'circle', x: 2668, y: 1086, r: 29 },
    { shape: 'circle', x: 3015, y: 3647, r: 28 },
    { shape: 'circle', x: 4025, y: 2389, r: 29 },
    { shape: 'circle', x: 3816, y: 1922, r: 40 },
    { shape: 'circle', x: 4031, y: 3476, r: 36 },
    { shape: 'circle', x: 2652, y: 1040, r: 24 },
    { shape: 'circle', x: 3593, y: 1755, r: 31 },
    { shape: 'circle', x: 3571, y: 1870, r: 30 },
    { shape: 'circle', x: 2361, y: 3590, r: 41 },
    { shape: 'circle', x: 1790, y: 3913, r: 35 },
    { shape: 'circle', x: 3787, y: 1852, r: 34 },
    { shape: 'circle', x: 1052, y: 2965, r: 26 },
    { shape: 'circle', x: 3868, y: 2541, r: 37 },
    { shape: 'circle', x: 741, y: 2720, r: 28 },
    { shape: 'circle', x: 2003, y: 575, r: 26 },
    { shape: 'circle', x: 1577, y: 3656, r: 32 },
    { shape: 'circle', x: 3970, y: 2283, r: 37 },
    { shape: 'circle', x: 1884, y: 3653, r: 40 },
    { shape: 'circle', x: 3783, y: 1611, r: 32 },
    { shape: 'circle', x: 1490, y: 1740, r: 41 },
    { shape: 'circle', x: 1216, y: 3210, r: 29 },
    { shape: 'circle', x: 1516, y: 4097, r: 35 },
    { shape: 'circle', x: 1909, y: 970, r: 26 },
    { shape: 'circle', x: 3063, y: 1199, r: 40 },
    { shape: 'circle', x: 2820, y: 1347, r: 31 },
    { shape: 'circle', x: 1805, y: 4415, r: 45 },
    { shape: 'circle', x: 1427, y: 4449, r: 42 },
    { shape: 'circle', x: 3975, y: 1469, r: 53 },
    { shape: 'circle', x: 4415, y: 1970, r: 31 },
    { shape: 'circle', x: 3417, y: 862, r: 45 },
    { shape: 'circle', x: 3373, y: 4006, r: 44 },
    { shape: 'circle', x: 3393, y: 3955, r: 32 },
    { shape: 'circle', x: 2053, y: 4339, r: 45 },
    { shape: 'circle', x: 785, y: 1773, r: 29 },
    { shape: 'circle', x: 4513, y: 2768, r: 41 },
    { shape: 'circle', x: 848, y: 1813, r: 43 },
    { shape: 'circle', x: 863, y: 1852, r: 29 },
    { shape: 'circle', x: 3852, y: 4061, r: 28 },
    { shape: 'circle', x: 1645, y: 4429, r: 53 },
    { shape: 'circle', x: 417, y: 1978, r: 37 },
    { shape: 'circle', x: 3290, y: 809, r: 39 },
    { shape: 'circle', x: 4549, y: 3177, r: 44 },
    { shape: 'circle', x: 413, y: 2011, r: 45 },
    { shape: 'circle', x: 4312, y: 4084, r: 41 },
    { shape: 'circle', x: 2476, y: 4085, r: 38 },
    { shape: 'circle', x: 1053, y: 878, r: 34 },
    { shape: 'circle', x: 4268, y: 4155, r: 31 },
    { shape: 'circle', x: 278, y: 2170, r: 42 },
    { shape: 'circle', x: 1193, y: 670, r: 41 },
    { shape: 'circle', x: 405, y: 3077, r: 43 },
    { shape: 'circle', x: 744, y: 4435, r: 53 },
    { shape: 'circle', x: 4554, y: 3433, r: 38 },
    { shape: 'circle', x: 4134, y: 1424, r: 54 },
    { shape: 'circle', x: 327, y: 3320, r: 41 },
    { shape: 'circle', x: 3134, y: 869, r: 51 },
    { shape: 'circle', x: 4216, y: 1670, r: 31 },
    { shape: 'circle', x: 3934, y: 1405, r: 40 },
    { shape: 'circle', x: 422, y: 2051, r: 47 },
    { shape: 'circle', x: 3216, y: 3874, r: 37 },
    { shape: 'circle', x: 2146, y: 4343, r: 38 },
    { shape: 'circle', x: 696, y: 3379, r: 49 },
    { shape: 'circle', x: 413, y: 1892, r: 52 },
    { shape: 'circle', x: 2536, y: 4091, r: 42 },
    { shape: 'circle', x: 976, y: 4373, r: 38 },
    { shape: 'circle', x: 4518, y: 2998, r: 32 },
    { shape: 'circle', x: 3044, y: 4186, r: 34 },
    { shape: 'circle', x: 397, y: 2067, r: 27 },
    { shape: 'circle', x: 470, y: 1796, r: 49 },
    { shape: 'circle', x: 3346, y: 4074, r: 50 },
    { shape: 'circle', x: 3866, y: 4141, r: 42 },
    { shape: 'circle', x: 3399, y: 3950, r: 36 },
    // ── 地标：沿古迹带切向铺开的城墙残段，中间留城门豁口 ──
    { shape: 'rect', x: 4361, y: 1434, w: 42, h: 168 },
    { shape: 'rect', x: 4464, y: 1618, w: 42, h: 209 },
    { shape: 'rect', x: 4479, y: 1860, w: 42, h: 188 },
    { shape: 'rect', x: 4571, y: 2310, w: 42, h: 180 },
    { shape: 'rect', x: 4514, y: 2541, w: 42, h: 166 },
    { shape: 'rect', x: 4502, y: 2769, w: 42, h: 164 },
    { shape: 'circle', x: 4509, y: 1891, r: 38 },
    { shape: 'circle', x: 4569, y: 2459, r: 38 },
    // ── 外环 古迹：西北一隅成群的城角，其余零散 ──
    { shape: 'rect', x: 3411, y: 3983, w: 308, h: 40 },
    { shape: 'rect', x: 856, y: 4341, w: 201, h: 40 },
    { shape: 'rect', x: 394, y: 2951, w: 40, h: 266 },
    { shape: 'rect', x: 1214, y: 441, w: 40, h: 187 },
    { shape: 'rect', x: 3146, y: 892, w: 295, h: 40 },
    { shape: 'rect', x: 4023, y: 1661, w: 312, h: 40 },
    { shape: 'rect', x: 342, y: 2124, w: 205, h: 40 },
    { shape: 'rect', x: 2644, y: 4189, w: 187, h: 40 },
    { shape: 'rect', x: 3031, y: 3821, w: 219, h: 40 },
    { shape: 'rect', x: 2182, y: 4160, w: 40, h: 242 },
    { shape: 'rect', x: 675, y: 3509, w: 40, h: 278 },
    { shape: 'rect', x: 206, y: 2524, w: 269, h: 40 },
    { shape: 'rect', x: 777, y: 1623, w: 275, h: 40 },
    { shape: 'rect', x: 628, y: 880, w: 201, h: 40 },
    { shape: 'rect', x: 2641, y: 489, w: 208, h: 40 },
    { shape: 'rect', x: 4329, y: 2524, w: 254, h: 40 },
    { shape: 'rect', x: 4517, y: 2946, w: 40, h: 296 },
    { shape: 'rect', x: 4395, y: 3616, w: 40, h: 186 },
    { shape: 'rect', x: 3888, y: 4215, w: 208, h: 40 },
    { shape: 'rect', x: 3240, y: 3830, w: 40, h: 243 },
    { shape: 'rect', x: 1884, y: 4274, w: 40, h: 231 },
    { shape: 'rect', x: 1092, y: 4366, w: 230, h: 40 },
    { shape: 'rect', x: 651, y: 3738, w: 40, h: 246 },
    { shape: 'rect', x: 496, y: 3270, w: 275, h: 40 },
    { shape: 'rect', x: 358, y: 2178, w: 40, h: 232 },
    { shape: 'rect', x: 833, y: 1673, w: 40, h: 196 },
    { shape: 'rect', x: 844, y: 1279, w: 40, h: 297 },
    { shape: 'rect', x: 922, y: 820, w: 244, h: 40 },
    { shape: 'rect', x: 3556, y: 850, w: 40, h: 197 },
    { shape: 'rect', x: 3908, y: 1250, w: 40, h: 282 },
    { shape: 'rect', x: 4146, y: 1869, w: 318, h: 40 },
    // ── 填平墙角孤岛的碎石（不填这几格泛洪就不是零孤岛） ──
    { shape: 'rect', x: 1568, y: 2240, w: 32, h: 32 },
    { shape: 'rect', x: 1600, y: 2240, w: 32, h: 32 },
    { shape: 'rect', x: 1568, y: 2272, w: 32, h: 32 },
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
