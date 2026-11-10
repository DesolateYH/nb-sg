import {
  CELL, CENTER_X, CENTER_Y, GRID_H, GRID_W, MAP_H, MAP_W,
  PLAYER_R, RING_INNER, RING_MID, RING_OUTER,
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
 * 四带地貌。渲染层据此给地面与障碍挑材质。
 * 只是「离中心村多远」的查表，不参与碰撞——碰撞只认 obstacles。
 *
 * `scree`（乱石岗）是第四带，压在谷壁脚下：古迹带之外那一圈崩落的碎石。
 * 加它的理由不是「多一种颜色」，而是图放大到 4800 之后，从中心村走到图边
 * 要穿过的地方比原来长一倍，三段递进撑不住那段路 —— 走十几秒换一次景，
 * 和走三十秒换一次景是两种体验。
 */
export type Terrain = 'bamboo' | 'creek' | 'ruins' | 'scree'

/**
 * 地带边界的半径：标称半径乘一个只跟**方位角**有关的系数。
 * 三个不同频率的正弦叠起来，把同心圆掰成瓣状——完美的同心圆俯视下读起来
 * 像个靶心，这是掰弯它最省事的办法：纯函数、无噪声表、两端算出来完全一致。
 *
 * 四条边界共用同一个系数，所以它们**永远不会互相穿插**：内外半径同比缩放，
 * 内环在任何方位都在中环里面、中环在外环里面。想改地带形状只动这里，
 * 渲染层的地面轮廓走 ringBoundary，是同一个函数，改完自动跟着变。
 *
 * 振幅上限是 0.092 + 0.043 + 0.025 = 16%。**从 26% 收下来是为了腾出第四带**：
 * 最外那条边界的最大半径必须压在半图宽 2400 之内（1950 × 1.16 = 2262），
 * 否则乱石岗会在正东正西这种轴向上被图边挤没。
 * 三个系数按同一个比例缩，所以边界的形状没变，只是起伏浅了一档。
 * 调大之前先看 constants.ts 上 RING_OUTER 的注释。
 */
export function ringRadiusAt(base: number, angle: number): number {
  return base * (1
    + 0.092 * Math.sin(angle * 3 + 0.6)
    + 0.043 * Math.sin(angle * 5 - 1.9)
    + 0.025 * Math.sin(angle * 8 + 2.4))
}

export function ringAt(x: number, y: number): Terrain {
  const dx = x - CENTER_X
  const dy = y - CENTER_Y
  const d = Math.hypot(dx, dy)
  const a = Math.atan2(dy, dx)
  if (d < ringRadiusAt(RING_INNER, a)) return 'bamboo'
  if (d < ringRadiusAt(RING_MID, a)) return 'creek'
  if (d < ringRadiusAt(RING_OUTER, a)) return 'ruins'
  return 'scree'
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
    { shape: 'circle', x: 1819, y: 2766, r: 43 },
    { shape: 'circle', x: 1834, y: 2764, r: 37 },
    { shape: 'circle', x: 1820, y: 2765, r: 42 },
    { shape: 'circle', x: 1811, y: 2800, r: 50 },
    { shape: 'circle', x: 2113, y: 3026, r: 41 },
    { shape: 'circle', x: 1940, y: 3004, r: 47 },
    { shape: 'circle', x: 2267, y: 2901, r: 41 },
    { shape: 'circle', x: 1716, y: 2285, r: 54 },
    { shape: 'circle', x: 1814, y: 2292, r: 35 },
    { shape: 'circle', x: 2891, y: 2291, r: 39 },
    { shape: 'circle', x: 2958, y: 2352, r: 35 },
    { shape: 'circle', x: 2725, y: 1896, r: 40 },
    { shape: 'circle', x: 2716, y: 1882, r: 56 },
    { shape: 'circle', x: 2560, y: 1796, r: 32 },
    { shape: 'circle', x: 3143, y: 2549, r: 53 },
    { shape: 'circle', x: 1991, y: 1964, r: 40 },
    { shape: 'circle', x: 3063, y: 2779, r: 46 },
    { shape: 'circle', x: 2910, y: 2295, r: 32 },
    { shape: 'circle', x: 2853, y: 2299, r: 41 },
    { shape: 'circle', x: 2919, y: 2297, r: 35 },
    { shape: 'circle', x: 2729, y: 2764, r: 31 },
    { shape: 'circle', x: 2720, y: 2766, r: 38 },
    { shape: 'circle', x: 2110, y: 1701, r: 36 },
    { shape: 'circle', x: 2075, y: 1823, r: 50 },
    { shape: 'circle', x: 2089, y: 1821, r: 36 },
    { shape: 'circle', x: 2135, y: 2035, r: 37 },
    { shape: 'circle', x: 1791, y: 2274, r: 52 },
    { shape: 'circle', x: 1791, y: 2281, r: 49 },
    { shape: 'circle', x: 3145, y: 2559, r: 53 },
    { shape: 'circle', x: 3145, y: 2600, r: 50 },
    { shape: 'circle', x: 3114, y: 2679, r: 33 },
    { shape: 'circle', x: 2720, y: 2754, r: 41 },
    { shape: 'circle', x: 2257, y: 2953, r: 53 },
    { shape: 'circle', x: 2142, y: 3008, r: 32 },
    { shape: 'circle', x: 1986, y: 3024, r: 46 },
    { shape: 'circle', x: 1802, y: 2760, r: 30 },
    { shape: 'circle', x: 1808, y: 2776, r: 53 },
    { shape: 'circle', x: 1812, y: 2190, r: 36 },
    { shape: 'circle', x: 1796, y: 2232, r: 44 },
    { shape: 'circle', x: 2051, y: 2019, r: 34 },
    { shape: 'circle', x: 2412, y: 3088, r: 42 },
    // ── 中环 溪流：西北蜿蜒到东南的一段弧，中间留浅滩 ──
    { shape: 'rect', x: 1390, y: 2017, w: 244, h: 48 },
    { shape: 'rect', x: 1443, y: 1927, w: 190, h: 46 },
    { shape: 'rect', x: 1451, y: 1836, w: 237, h: 43 },
    { shape: 'rect', x: 1489, y: 1765, w: 202, h: 45 },
    { shape: 'rect', x: 1422, y: 1729, w: 248, h: 38 },
    { shape: 'rect', x: 1596, y: 1547, w: 41, h: 169 },
    { shape: 'rect', x: 1761, y: 1208, w: 44, h: 221 },
    { shape: 'rect', x: 1986, y: 1244, w: 47, h: 246 },
    { shape: 'rect', x: 2006, y: 1349, w: 40, h: 168 },
    { shape: 'rect', x: 2358, y: 1292, w: 41, h: 210 },
    { shape: 'rect', x: 2453, y: 1310, w: 42, h: 245 },
    { shape: 'rect', x: 2507, y: 1378, w: 41, h: 247 },
    { shape: 'rect', x: 2565, y: 1494, w: 47, h: 238 },
    { shape: 'rect', x: 2699, y: 1548, w: 46, h: 242 },
    { shape: 'rect', x: 2819, y: 1533, w: 44, h: 161 },
    { shape: 'rect', x: 2902, y: 1450, w: 34, h: 249 },
    { shape: 'rect', x: 2998, y: 1486, w: 36, h: 236 },
    { shape: 'rect', x: 3080, y: 1546, w: 45, h: 217 },
    { shape: 'rect', x: 3086, y: 1706, w: 172, h: 41 },
    { shape: 'rect', x: 3126, y: 1793, w: 196, h: 36 },
    { shape: 'rect', x: 3153, y: 1883, w: 224, h: 36 },
    { shape: 'rect', x: 2952, y: 3218, w: 42, h: 190 },
    { shape: 'rect', x: 2285, y: 3328, w: 42, h: 160 },
    { shape: 'rect', x: 1437, y: 3145, w: 210, h: 42 },
    { shape: 'rect', x: 3419, y: 2390, w: 230, h: 42 },
    { shape: 'rect', x: 2423, y: 1064, w: 42, h: 180 },
    { shape: 'rect', x: 1266, y: 2451, w: 200, h: 42 },
    { shape: 'rect', x: 3502, y: 3010, w: 170, h: 42 },
    // ── 卵石 / 荒石 ──
    { shape: 'circle', x: 3061, y: 1623, r: 29 },
    { shape: 'circle', x: 2471, y: 3527, r: 26 },
    { shape: 'circle', x: 2499, y: 3215, r: 29 },
    { shape: 'circle', x: 1819, y: 1253, r: 27 },
    { shape: 'circle', x: 3479, y: 2451, r: 38 },
    { shape: 'circle', x: 3327, y: 2598, r: 33 },
    { shape: 'circle', x: 3191, y: 1976, r: 36 },
    { shape: 'circle', x: 2221, y: 1182, r: 37 },
    { shape: 'circle', x: 1565, y: 2771, r: 32 },
    { shape: 'circle', x: 2065, y: 1565, r: 33 },
    { shape: 'circle', x: 1938, y: 3238, r: 41 },
    { shape: 'circle', x: 2187, y: 3293, r: 32 },
    { shape: 'circle', x: 1782, y: 1864, r: 41 },
    { shape: 'circle', x: 2442, y: 1356, r: 38 },
    { shape: 'circle', x: 1758, y: 3075, r: 31 },
    { shape: 'circle', x: 1461, y: 2003, r: 25 },
    { shape: 'circle', x: 3498, y: 2000, r: 39 },
    { shape: 'circle', x: 3039, y: 3117, r: 38 },
    { shape: 'circle', x: 3527, y: 2303, r: 40 },
    { shape: 'circle', x: 2563, y: 1492, r: 29 },
    { shape: 'circle', x: 2902, y: 3396, r: 28 },
    { shape: 'circle', x: 3522, y: 2393, r: 29 },
    { shape: 'circle', x: 3435, y: 2016, r: 40 },
    { shape: 'circle', x: 3476, y: 3110, r: 36 },
    { shape: 'circle', x: 2550, y: 1465, r: 24 },
    { shape: 'circle', x: 3266, y: 1932, r: 31 },
    { shape: 'circle', x: 3233, y: 2004, r: 30 },
    { shape: 'circle', x: 2371, y: 3264, r: 41 },
    { shape: 'circle', x: 1953, y: 3399, r: 35 },
    { shape: 'circle', x: 3397, y: 2006, r: 34 },
    { shape: 'circle', x: 1482, y: 2731, r: 26 },
    { shape: 'circle', x: 3405, y: 2496, r: 37 },
    { shape: 'circle', x: 1252, y: 2621, r: 28 },
    { shape: 'circle', x: 2143, y: 1219, r: 26 },
    { shape: 'circle', x: 1863, y: 3220, r: 32 },
    { shape: 'circle', x: 3518, y: 2339, r: 37 },
    { shape: 'circle', x: 2053, y: 3243, r: 40 },
    { shape: 'circle', x: 3417, y: 1820, r: 32 },
    { shape: 'circle', x: 1737, y: 1919, r: 41 },
    { shape: 'circle', x: 1643, y: 2958, r: 29 },
    { shape: 'circle', x: 1803, y: 3546, r: 35 },
    { shape: 'circle', x: 2082, y: 1474, r: 26 },
    { shape: 'circle', x: 2906, y: 1524, r: 40 },
    { shape: 'circle', x: 2706, y: 1631, r: 31 },
    { shape: 'circle', x: 3135, y: 3551, r: 32 },
    { shape: 'circle', x: 2151, y: 3823, r: 45 },
    { shape: 'circle', x: 1179, y: 1913, r: 29 },
    { shape: 'circle', x: 3873, y: 2656, r: 41 },
    { shape: 'circle', x: 1234, y: 2012, r: 43 },
    { shape: 'circle', x: 1220, y: 1979, r: 29 },
    { shape: 'circle', x: 3377, y: 3508, r: 28 },
    { shape: 'circle', x: 1874, y: 3815, r: 53 },
    { shape: 'circle', x: 1025, y: 2286, r: 37 },
    { shape: 'circle', x: 3068, y: 1205, r: 39 },
    { shape: 'circle', x: 3894, y: 3302, r: 42 },
    { shape: 'circle', x: 3329, y: 1287, r: 27 },
    { shape: 'circle', x: 3983, y: 2504, r: 43 },
    { shape: 'circle', x: 3935, y: 2680, r: 47 },
    { shape: 'circle', x: 1361, y: 1526, r: 33 },
    { shape: 'circle', x: 2629, y: 982, r: 40 },
    { shape: 'circle', x: 2601, y: 938, r: 40 },
    { shape: 'circle', x: 3795, y: 3431, r: 31 },
    { shape: 'circle', x: 848, y: 2246, r: 42 },
    { shape: 'circle', x: 1546, y: 1175, r: 41 },
    { shape: 'circle', x: 994, y: 2877, r: 43 },
    { shape: 'circle', x: 1439, y: 3769, r: 53 },
    { shape: 'circle', x: 3853, y: 3096, r: 38 },
    { shape: 'circle', x: 3680, y: 1679, r: 54 },
    { shape: 'circle', x: 953, y: 3042, r: 41 },
    { shape: 'circle', x: 2976, y: 1250, r: 51 },
    { shape: 'circle', x: 2275, y: 763, r: 38 },
    { shape: 'circle', x: 3388, y: 1475, r: 37 },
    { shape: 'circle', x: 2031, y: 713, r: 27 },
    { shape: 'circle', x: 1735, y: 3904, r: 40 },
    { shape: 'circle', x: 3935, y: 3035, r: 28 },
    { shape: 'circle', x: 3617, y: 1571, r: 39 },
    { shape: 'circle', x: 3868, y: 1879, r: 31 },
    { shape: 'circle', x: 1661, y: 3730, r: 49 },
    { shape: 'circle', x: 934, y: 2966, r: 31 },
    { shape: 'circle', x: 3920, y: 3298, r: 35 },
    { shape: 'circle', x: 3708, y: 1790, r: 34 },
    { shape: 'circle', x: 1888, y: 858, r: 44 },
    { shape: 'circle', x: 2841, y: 3539, r: 34 },
    { shape: 'circle', x: 862, y: 2238, r: 27 },
    { shape: 'circle', x: 3115, y: 3667, r: 50 },
    { shape: 'circle', x: 3361, y: 3602, r: 42 },
    { shape: 'circle', x: 3138, y: 3546, r: 36 },
    { shape: 'circle', x: 986, y: 3053, r: 42 },
    { shape: 'circle', x: 3642, y: 1624, r: 30 },
    { shape: 'circle', x: 2855, y: 765, r: 53 },
    { shape: 'circle', x: 2513, y: 774, r: 53 },
    { shape: 'circle', x: 2399, y: 3766, r: 44 },
    { shape: 'circle', x: 3562, y: 1711, r: 52 },
    { shape: 'circle', x: 1741, y: 784, r: 41 },
    // ── 地标：沿古迹带切向铺开的城墙残段，中间留城门豁口 ──
    { shape: 'rect', x: 1462, y: 900, w: 168, h: 42 },
    { shape: 'rect', x: 1593, y: 802, w: 209, h: 42 },
    { shape: 'rect', x: 1784, y: 771, w: 188, h: 42 },
    { shape: 'rect', x: 2130, y: 663, w: 180, h: 42 },
    { shape: 'rect', x: 2317, y: 689, w: 166, h: 42 },
    { shape: 'rect', x: 2497, y: 679, w: 164, h: 42 },
    { shape: 'circle', x: 1828, y: 790, r: 38 },
    { shape: 'circle', x: 2268, y: 697, r: 38 },
    // ── 三带 古迹：西北一隅成群的城角，其余零散 ──
    { shape: 'rect', x: 3842, y: 2655, w: 240, h: 40 },
    { shape: 'rect', x: 3168, y: 3604, w: 242, h: 40 },
    { shape: 'rect', x: 947, y: 2761, w: 40, h: 266 },
    { shape: 'rect', x: 1545, y: 1166, w: 192, h: 40 },
    { shape: 'rect', x: 2268, y: 679, w: 40, h: 227 },
    { shape: 'rect', x: 3073, y: 1114, w: 40, h: 265 },
    { shape: 'rect', x: 3520, y: 1864, w: 314, h: 40 },
    { shape: 'rect', x: 903, y: 2251, w: 280, h: 40 },
    { shape: 'rect', x: 2429, y: 3631, w: 219, h: 40 },
    { shape: 'rect', x: 3825, y: 2953, w: 40, h: 242 },
    { shape: 'rect', x: 2950, y: 3404, w: 40, h: 229 },
    { shape: 'rect', x: 2295, y: 3611, w: 40, h: 278 },
    { shape: 'rect', x: 1686, y: 3746, w: 269, h: 40 },
    { shape: 'rect', x: 1086, y: 3221, w: 275, h: 40 },
    { shape: 'rect', x: 735, y: 2489, w: 201, h: 40 },
    { shape: 'rect', x: 1052, y: 1756, w: 244, h: 40 },
    { shape: 'rect', x: 1309, y: 1513, w: 255, h: 40 },
    { shape: 'rect', x: 1824, y: 690, w: 40, h: 188 },
    { shape: 'rect', x: 2613, y: 924, w: 40, h: 241 },
    { shape: 'rect', x: 3346, y: 1394, w: 40, h: 212 },
    { shape: 'rect', x: 3786, y: 2163, w: 316, h: 40 },
    { shape: 'rect', x: 3720, y: 2481, w: 255, h: 40 },
    { shape: 'rect', x: 3744, y: 2863, w: 284, h: 40 },
    { shape: 'rect', x: 3824, y: 3210, w: 40, h: 255 },
    { shape: 'rect', x: 3195, y: 3498, w: 206, h: 40 },
    { shape: 'rect', x: 2897, y: 3495, w: 242, h: 40 },
    { shape: 'rect', x: 2328, y: 3802, w: 194, h: 40 },
    { shape: 'rect', x: 2000, y: 3769, w: 40, h: 310 },
    { shape: 'rect', x: 1551, y: 3664, w: 40, h: 232 },
    { shape: 'rect', x: 1238, y: 3297, w: 40, h: 196 },
    { shape: 'rect', x: 1064, y: 2902, w: 40, h: 297 },
    { shape: 'rect', x: 737, y: 2679, w: 244, h: 40 },
    { shape: 'rect', x: 779, y: 2301, w: 222, h: 40 },
    { shape: 'rect', x: 1193, y: 1857, w: 40, h: 277 },
    { shape: 'rect', x: 1262, y: 1548, w: 40, h: 197 },
    { shape: 'rect', x: 1447, y: 1186, w: 40, h: 282 },
    { shape: 'rect', x: 1598, y: 1002, w: 318, h: 40 },
    { shape: 'rect', x: 1925, y: 649, w: 277, h: 40 },
    { shape: 'rect', x: 2384, y: 746, w: 260, h: 40 },
    { shape: 'rect', x: 2913, y: 1215, w: 315, h: 40 },
    { shape: 'rect', x: 3170, y: 1303, w: 204, h: 40 },
    { shape: 'rect', x: 3378, y: 1598, w: 277, h: 40 },
    { shape: 'rect', x: 3826, y: 1877, w: 40, h: 272 },
    // ── 四带 乱石岗：谷壁脚下崩落的碎石，一大带几小 ──
    { shape: 'circle', x: 4164, y: 4082, r: 68 },
    { shape: 'circle', x: 4178, y: 4203, r: 24 },
    { shape: 'circle', x: 4072, y: 4058, r: 28 },
    { shape: 'circle', x: 4207, y: 4144, r: 39 },
    { shape: 'circle', x: 4169, y: 4182, r: 21 },
    { shape: 'circle', x: 4544, y: 2146, r: 21 },
    { shape: 'circle', x: 4568, y: 1986, r: 24 },
    { shape: 'circle', x: 466, y: 1165, r: 64 },
    { shape: 'circle', x: 434, y: 1323, r: 38 },
    { shape: 'circle', x: 357, y: 1073, r: 24 },
    { shape: 'circle', x: 379, y: 3934, r: 63 },
    { shape: 'circle', x: 365, y: 4347, r: 27 },
    { shape: 'circle', x: 348, y: 4003, r: 25 },
    { shape: 'circle', x: 2538, y: 4295, r: 58 },
    { shape: 'circle', x: 2532, y: 4399, r: 22 },
    { shape: 'circle', x: 2581, y: 4248, r: 33 },
    { shape: 'circle', x: 2635, y: 4229, r: 20 },
    { shape: 'circle', x: 2530, y: 4347, r: 33 },
    { shape: 'circle', x: 4292, y: 238, r: 60 },
    { shape: 'circle', x: 4246, y: 317, r: 32 },
    { shape: 'circle', x: 4368, y: 239, r: 21 },
    { shape: 'circle', x: 4140, y: 3839, r: 63 },
    { shape: 'circle', x: 4104, y: 3900, r: 29 },
    { shape: 'circle', x: 4105, y: 3777, r: 20 },
    { shape: 'circle', x: 4209, y: 3840, r: 36 },
    { shape: 'circle', x: 246, y: 1785, r: 57 },
    { shape: 'circle', x: 277, y: 1866, r: 35 },
    { shape: 'circle', x: 265, y: 1691, r: 26 },
    { shape: 'circle', x: 309, y: 1852, r: 33 },
    { shape: 'circle', x: 299, y: 1825, r: 28 },
    { shape: 'circle', x: 4400, y: 3500, r: 52 },
    { shape: 'circle', x: 4337, y: 3608, r: 27 },
    { shape: 'circle', x: 4338, y: 3389, r: 26 },
    { shape: 'circle', x: 4470, y: 3501, r: 39 },
    { shape: 'circle', x: 4350, y: 3583, r: 34 },
    { shape: 'circle', x: 1403, y: 4499, r: 56 },
    { shape: 'circle', x: 1362, y: 4569, r: 38 },
    { shape: 'circle', x: 1359, y: 4419, r: 37 },
    { shape: 'circle', x: 1524, y: 4501, r: 36 },
    { shape: 'circle', x: 1361, y: 4569, r: 21 },
    { shape: 'circle', x: 3562, y: 423, r: 68 },
    { shape: 'circle', x: 3511, y: 510, r: 28 },
    { shape: 'circle', x: 3502, y: 317, r: 36 },
    { shape: 'circle', x: 3675, y: 425, r: 28 },
    { shape: 'circle', x: 640, y: 1160, r: 51 },
    { shape: 'circle', x: 575, y: 1273, r: 30 },
    { shape: 'circle', x: 588, y: 1067, r: 36 },
    { shape: 'circle', x: 4537, y: 3000, r: 33 },
    { shape: 'circle', x: 4554, y: 2844, r: 34 },
    { shape: 'circle', x: 383, y: 336, r: 74 },
    { shape: 'circle', x: 334, y: 420, r: 30 },
    { shape: 'circle', x: 337, y: 254, r: 23 },
    { shape: 'circle', x: 462, y: 337, r: 38 },
    { shape: 'circle', x: 323, y: 435, r: 24 },
    { shape: 'circle', x: 429, y: 3362, r: 77 },
    { shape: 'circle', x: 368, y: 3439, r: 34 },
    { shape: 'circle', x: 386, y: 3297, r: 24 },
    { shape: 'circle', x: 4084, y: 1115, r: 61 },
    { shape: 'circle', x: 4146, y: 1199, r: 27 },
    { shape: 'circle', x: 4123, y: 992, r: 40 },
    { shape: 'circle', x: 4235, y: 1294, r: 33 },
    { shape: 'circle', x: 4142, y: 1184, r: 24 },
    { shape: 'circle', x: 543, y: 1024, r: 70 },
    { shape: 'circle', x: 504, y: 1090, r: 38 },
    { shape: 'circle', x: 494, y: 936, r: 24 },
    { shape: 'circle', x: 634, y: 1026, r: 24 },
    { shape: 'circle', x: 4142, y: 1232, r: 57 },
    { shape: 'circle', x: 4106, y: 1295, r: 21 },
    { shape: 'circle', x: 4089, y: 1138, r: 40 },
    { shape: 'circle', x: 4237, y: 1286, r: 25 },
    { shape: 'circle', x: 3487, y: 644, r: 73 },
    { shape: 'circle', x: 3443, y: 719, r: 27 },
    { shape: 'circle', x: 3451, y: 580, r: 31 },
    { shape: 'circle', x: 3549, y: 645, r: 38 },
    { shape: 'circle', x: 3449, y: 706, r: 26 },
    { shape: 'circle', x: 600, y: 1470, r: 57 },
    { shape: 'circle', x: 546, y: 1483, r: 27 },
    { shape: 'circle', x: 495, y: 1487, r: 21 },
    { shape: 'circle', x: 663, y: 1540, r: 36 },
    { shape: 'circle', x: 507, y: 1476, r: 28 },
    { shape: 'circle', x: 4131, y: 4064, r: 57 },
    { shape: 'circle', x: 4128, y: 4114, r: 20 },
    { shape: 'circle', x: 4071, y: 3999, r: 36 },
    { shape: 'circle', x: 4217, y: 4082, r: 36 },
    { shape: 'circle', x: 4145, y: 4116, r: 32 },
    { shape: 'circle', x: 4032, y: 4520, r: 71 },
    { shape: 'circle', x: 3957, y: 4482, r: 22 },
    { shape: 'circle', x: 3737, y: 4161, r: 40 },
    { shape: 'circle', x: 4131, y: 4399, r: 20 },
    { shape: 'circle', x: 3981, y: 4497, r: 38 },
    { shape: 'circle', x: 757, y: 1638, r: 71 },
    { shape: 'circle', x: 720, y: 1760, r: 31 },
    { shape: 'circle', x: 611, y: 1496, r: 39 },
    { shape: 'circle', x: 712, y: 1670, r: 20 },
    { shape: 'circle', x: 244, y: 1688, r: 48 },
    { shape: 'circle', x: 240, y: 1776, r: 37 },
    { shape: 'circle', x: 246, y: 1613, r: 40 },
    { shape: 'circle', x: 262, y: 1683, r: 30 },
    { shape: 'circle', x: 3084, y: 4034, r: 73 },
    { shape: 'circle', x: 3036, y: 4117, r: 39 },
    { shape: 'circle', x: 3170, y: 4035, r: 34 },
    { shape: 'circle', x: 3034, y: 4116, r: 29 },
    { shape: 'circle', x: 2513, y: 4301, r: 66 },
    { shape: 'circle', x: 2519, y: 4411, r: 30 },
    { shape: 'circle', x: 2534, y: 4263, r: 26 },
    { shape: 'circle', x: 2606, y: 4240, r: 29 },
    { shape: 'circle', x: 2765, y: 4146, r: 68 },
    { shape: 'circle', x: 2705, y: 4188, r: 31 },
    { shape: 'circle', x: 2719, y: 4122, r: 36 },
    { shape: 'circle', x: 1259, y: 667, r: 55 },
    { shape: 'circle', x: 1227, y: 721, r: 21 },
    { shape: 'circle', x: 1203, y: 566, r: 34 },
    { shape: 'circle', x: 1374, y: 669, r: 26 },
    { shape: 'circle', x: 1227, y: 719, r: 20 },
    { shape: 'circle', x: 4370, y: 3793, r: 58 },
    { shape: 'circle', x: 4308, y: 3899, r: 28 },
    { shape: 'circle', x: 4329, y: 3720, r: 24 },
    { shape: 'circle', x: 4454, y: 3794, r: 23 },
    { shape: 'circle', x: 4339, y: 3845, r: 30 },
    { shape: 'circle', x: 1102, y: 4482, r: 52 },
    { shape: 'circle', x: 1056, y: 4560, r: 35 },
    { shape: 'circle', x: 1059, y: 4404, r: 30 },
    { shape: 'circle', x: 3177, y: 4173, r: 56 },
    { shape: 'circle', x: 3137, y: 4241, r: 27 },
    { shape: 'circle', x: 3115, y: 4063, r: 40 },
    { shape: 'circle', x: 3251, y: 4174, r: 27 },
    { shape: 'circle', x: 4488, y: 2574, r: 47 },
    { shape: 'circle', x: 4425, y: 2680, r: 28 },
    { shape: 'circle', x: 4426, y: 2464, r: 32 },
    { shape: 'circle', x: 4561, y: 2575, r: 38 },
    { shape: 'circle', x: 4202, y: 4192, r: 50 },
    { shape: 'circle', x: 3962, y: 4475, r: 23 },
    { shape: 'circle', x: 3929, y: 4018, r: 40 },
    { shape: 'circle', x: 4190, y: 4235, r: 30 },
    { shape: 'circle', x: 406, y: 1944, r: 51 },
    { shape: 'circle', x: 389, y: 1942, r: 31 },
    { shape: 'circle', x: 315, y: 1847, r: 25 },
    { shape: 'circle', x: 574, y: 1917, r: 24 },
    { shape: 'circle', x: 379, y: 1036, r: 60 },
    { shape: 'circle', x: 424, y: 1303, r: 22 },
    { shape: 'circle', x: 217, y: 1004, r: 30 },
    { shape: 'circle', x: 429, y: 1140, r: 37 },
    { shape: 'circle', x: 210, y: 1474, r: 36 },
    { shape: 'circle', x: 3879, y: 479, r: 73 },
    { shape: 'circle', x: 3797, y: 471, r: 38 },
    { shape: 'circle', x: 3760, y: 426, r: 23 },
    { shape: 'circle', x: 3952, y: 405, r: 32 },
    { shape: 'circle', x: 238, y: 3580, r: 71 },
    { shape: 'circle', x: 281, y: 3713, r: 38 },
    { shape: 'circle', x: 298, y: 3535, r: 27 },
    { shape: 'circle', x: 289, y: 3563, r: 25 },
    { shape: 'circle', x: 282, y: 3682, r: 28 },
    { shape: 'circle', x: 2243, y: 4432, r: 70 },
    { shape: 'circle', x: 2191, y: 4521, r: 23 },
    { shape: 'circle', x: 2195, y: 4348, r: 26 },
    { shape: 'circle', x: 2313, y: 4433, r: 21 },
    { shape: 'circle', x: 4077, y: 1125, r: 58 },
    { shape: 'circle', x: 4014, y: 1233, r: 28 },
    { shape: 'circle', x: 4028, y: 1037, r: 39 },
    { shape: 'circle', x: 4120, y: 1146, r: 32 },
    { shape: 'circle', x: 4019, y: 1221, r: 20 },
    { shape: 'circle', x: 2465, y: 4499, r: 56 },
    { shape: 'circle', x: 2434, y: 4553, r: 25 },
    { shape: 'circle', x: 2405, y: 4392, r: 32 },
    { shape: 'circle', x: 1317, y: 452, r: 73 },
    { shape: 'circle', x: 1278, y: 518, r: 22 },
    { shape: 'circle', x: 1266, y: 361, r: 29 },
    { shape: 'circle', x: 1417, y: 453, r: 24 },
    { shape: 'circle', x: 3051, y: 4395, r: 58 },
    { shape: 'circle', x: 3011, y: 4463, r: 27 },
    { shape: 'circle', x: 2993, y: 4292, r: 37 },
    { shape: 'circle', x: 4150, y: 4459, r: 75 },
    { shape: 'circle', x: 4076, y: 4559, r: 28 },
    { shape: 'circle', x: 4141, y: 4409, r: 34 },
    { shape: 'circle', x: 4219, y: 4450, r: 33 },
    { shape: 'circle', x: 4091, y: 4532, r: 23 },
    { shape: 'circle', x: 368, y: 2721, r: 68 },
    { shape: 'circle', x: 311, y: 2818, r: 28 },
    { shape: 'circle', x: 322, y: 2640, r: 28 },
    { shape: 'circle', x: 1384, y: 323, r: 60 },
    { shape: 'circle', x: 1327, y: 419, r: 22 },
    { shape: 'circle', x: 1339, y: 242, r: 40 },
    // ── 填平墙角孤岛的碎石（不填这几格泛洪就不是零孤岛） ──
    { shape: 'rect', x: 544, y: 1184, w: 32, h: 32 },
    { shape: 'rect', x: 480, y: 1248, w: 32, h: 32 },
    { shape: 'rect', x: 2624, y: 1760, w: 32, h: 32 },
    { shape: 'rect', x: 3616, y: 1760, w: 32, h: 32 },
    { shape: 'rect', x: 2624, y: 1792, w: 32, h: 32 },
    { shape: 'rect', x: 3488, y: 1792, w: 32, h: 32 },
    { shape: 'rect', x: 3520, y: 1792, w: 32, h: 32 },
    { shape: 'rect', x: 3552, y: 1792, w: 32, h: 32 },
    { shape: 'rect', x: 3584, y: 1792, w: 32, h: 32 },
    { shape: 'rect', x: 3616, y: 1792, w: 32, h: 32 },
    { shape: 'rect', x: 3456, y: 1856, w: 32, h: 32 },
    { shape: 'rect', x: 3424, y: 1888, w: 32, h: 32 },
    { shape: 'rect', x: 3456, y: 1888, w: 32, h: 32 },
    { shape: 'rect', x: 3424, y: 1920, w: 32, h: 32 },
    { shape: 'rect', x: 3072, y: 4160, w: 32, h: 32 },
    { shape: 'rect', x: 3040, y: 4224, w: 32, h: 32 },
  ],
}

export function cellOf(x: number, y: number): Cell {
  // 非有限坐标不能参与格量化：Math.floor(NaN) 是 NaN，下游 inBounds 与
  // 数组下标都会被污染成 NaN。统一退到 (0, 0)，让 walkable/inBounds 自然判 false
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { cx: 0, cy: 0 }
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
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(r)) return true
  const rr = r < 0 ? 0 : r
  if (x < rr || y < rr || x > map.width - rr || y > map.height - rr) return true
  for (const o of map.obstacles) {
    if (o.shape === 'rect') {
      const nx = Math.max(o.x, Math.min(x, o.x + o.w))
      const ny = Math.max(o.y, Math.min(y, o.y + o.h))
      if ((x - nx) ** 2 + (y - ny) ** 2 < rr * rr) return true
      continue
    }
    if ((x - o.x) ** 2 + (y - o.y) ** 2 < (o.r + rr) ** 2) return true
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
 * 世界端点之间的视线。格心 Bresenham 只是保守的预检，不能代替真实线段：
 * 角色和精确点击点都有格内偏移，同一对格子里的两条线可能经过不同的格子。
 *
 * 每步走到下一条格边；以交叉相乘比较相交顺序，不做固定步长采样。
 * 同时越过横竖边时仍检查两个正交侧格，保持禁止斜穿墙角的规则。
 * 世界几何读取实际小数坐标；整数 A* 的代价、启发式和平手规则不受影响。
 * 两端对同一输入运行同一纯函数，不量化角色位置或精确落点。
 */
function worldLineOfSight(g: Grid, from: Waypoint, to: Waypoint): boolean {
  const start = cellOf(from.x, from.y)
  const end = cellOf(to.x, to.y)
  if (!lineOfSight(g, start.cx, start.cy, end.cx, end.cy)) return false

  let cx = start.cx
  let cy = start.cy
  const dx = to.x - from.x
  const dy = to.y - from.y
  const sx = Math.sign(dx)
  const sy = Math.sign(dy)
  while (cx !== end.cx || cy !== end.cy) {
    let mx = cx !== end.cx
    let my = cy !== end.cy
    if (mx && my) {
      const bx = (sx > 0 ? cx + 1 : cx) * CELL
      const by = (sy > 0 ? cy + 1 : cy) * CELL
      const crossX = Math.abs(bx - from.x) * Math.abs(dy)
      const crossY = Math.abs(by - from.y) * Math.abs(dx)
      mx = crossX <= crossY
      my = crossY <= crossX
    }
    if (mx && my && (!walkable(g, cx + sx, cy) || !walkable(g, cx, cy + sy))) return false
    if (mx) cx += sx
    if (my) cy += sy
    if (!walkable(g, cx, cy)) return false
  }
  return true
}

/** 从实际 anchor 起，只省略整段世界坐标直线安全的中间点。 */
function stringPull(g: Grid, from: Waypoint, pts: Waypoint[]): Waypoint[] {
  const out: Waypoint[] = []
  let anchor = from
  let i = 0
  while (i < pts.length) {
    let pick = i
    for (let k = pts.length - 1; k >= i; k--) {
      if (!worldLineOfSight(g, anchor, pts[k])) continue
      pick = k
      break
    }
    out.push(pts[pick])
    anchor = pts[pick]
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
 *   2. 世界坐标视线直连 → 直接返回精确落点，不进 A*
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
  const origin = { x: fromX, y: fromY }
  if (worldLineOfSight(g, origin, goal)) return [goal]

  const cells = aStar(g, from.cx, from.cy, to.cx, to.cy)
  if (cells.length === 0) return []
  // 首尾格心提供必定安全的格内衔接；不能直接用精确末点覆盖终点格心。
  // 平滑会移除可安全省略的格心，保留真正绕开障碍所需的那些。
  const pts = [cellCenter(from), ...cells.map(cellCenter), goal]
  return stringPull(g, origin, pts)
}
