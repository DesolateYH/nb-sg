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
 * 加它的理由不是「多一种颜色」，而是图放大到 9600 之后，从中心村走到图边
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
 * 最外那条边界的最大半径必须压在半图宽 4800 之内（3900 × 1.16 = 4524），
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
  // 非有限坐标经 hypot/atan2 仍是 NaN，四次半径比较全为假会掉进最后的
  // 'scree'，把坏快照说成最外围、最危险的一带。与 weatherAt 对非有限 tick
  // 退化成晴天的口径一致：坏读数落到安全的第一档（中心村竹林）。
  if (!Number.isFinite(x) || !Number.isFinite(y)) return 'bamboo'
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
  // 非有限 / 非整数 / 少于 3 步的 steps 无法构成闭合多边形；
  // Infinity 会让循环永不结束，NaN/0 会让除法产出 NaN。统一退化成空数组。
  if (!Number.isFinite(steps) || !Number.isInteger(steps) || steps < 3) return []
  const pts: Waypoint[] = []
  for (let i = 0; i < steps; i++) {
    const a = (Math.PI * 2 * i) / steps
    const r = ringRadiusAt(base, a)
    pts.push({ x: CENTER_X + Math.cos(a) * r, y: CENTER_Y + Math.sin(a) * r })
  }
  return pts
}

/**
 * 巴郡东郊 —— 俯视角方形谷地（9600 × 9600），中心村出生，越往外怪越强。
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
    { shape: 'rect', x: 4624, y: 4630, w: 120, h: 74 },
    { shape: 'rect', x: 4624, y: 4856, w: 64, h: 130 },
    { shape: 'rect', x: 4862, y: 4616, w: 78, h: 96 },
    { shape: 'rect', x: 4900, y: 4856, w: 56, h: 76 },
    { shape: 'rect', x: 4856, y: 4890, w: 140, h: 58 },
    { shape: 'rect', x: 4690, y: 4900, w: 74, h: 70 },
    // ── 内环 竹林：西南密、东北疏，丛径 30~58 不等 ──
    { shape: 'circle', x: 3791, y: 5455, r: 43 },
    { shape: 'circle', x: 3713, y: 5340, r: 37 },
    { shape: 'circle', x: 3655, y: 5372, r: 42 },
    { shape: 'circle', x: 3778, y: 5593, r: 50 },
    { shape: 'circle', x: 4172, y: 5814, r: 41 },
    { shape: 'circle', x: 3967, y: 5854, r: 47 },
    { shape: 'circle', x: 4347, y: 5676, r: 41 },
    { shape: 'circle', x: 3491, y: 4745, r: 54 },
    { shape: 'circle', x: 3689, y: 4763, r: 35 },
    { shape: 'circle', x: 3560, y: 4648, r: 54 },
    { shape: 'circle', x: 5782, y: 4582, r: 39 },
    { shape: 'circle', x: 5915, y: 4704, r: 35 },
    { shape: 'circle', x: 5536, y: 3873, r: 40 },
    { shape: 'circle', x: 4887, y: 3595, r: 32 },
    { shape: 'circle', x: 6136, y: 5127, r: 53 },
    { shape: 'circle', x: 3982, y: 3927, r: 40 },
    { shape: 'circle', x: 5243, y: 5792, r: 37 },
    { shape: 'circle', x: 5305, y: 5829, r: 39 },
    { shape: 'circle', x: 5945, y: 5564, r: 46 },
    { shape: 'circle', x: 5000, y: 4250, r: 57 },
    { shape: 'circle', x: 4913, y: 4182, r: 43 },
    { shape: 'circle', x: 5079, y: 4187, r: 28 },
    { shape: 'circle', x: 5813, y: 4431, r: 32 },
    { shape: 'circle', x: 5739, y: 4443, r: 41 },
    { shape: 'circle', x: 5259, y: 4864, r: 35 },
    { shape: 'circle', x: 5551, y: 5551, r: 31 },
    { shape: 'circle', x: 5585, y: 5682, r: 51 },
    { shape: 'circle', x: 5591, y: 5591, r: 38 },
    { shape: 'circle', x: 4775, y: 5528, r: 48 },
    { shape: 'circle', x: 4748, y: 5449, r: 45 },
    { shape: 'circle', x: 4145, y: 6031, r: 29 },
    { shape: 'circle', x: 4171, y: 5983, r: 36 },
    { shape: 'circle', x: 4437, y: 3503, r: 36 },
    { shape: 'circle', x: 4402, y: 3624, r: 50 },
    { shape: 'circle', x: 4210, y: 4314, r: 32 },
    { shape: 'circle', x: 4177, y: 4290, r: 37 },
    { shape: 'circle', x: 3810, y: 4713, r: 52 },
    { shape: 'circle', x: 3844, y: 4619, r: 49 },
    { shape: 'circle', x: 3888, y: 4743, r: 57 },
    { shape: 'circle', x: 4410, y: 5127, r: 43 },
    { shape: 'circle', x: 4349, y: 5067, r: 36 },
    { shape: 'circle', x: 5449, y: 3762, r: 50 },
    { shape: 'circle', x: 5353, y: 3858, r: 44 },
    { shape: 'circle', x: 5359, y: 3762, r: 58 },
    { shape: 'circle', x: 5428, y: 3672, r: 40 },
    { shape: 'circle', x: 5412, y: 4447, r: 37 },
    { shape: 'circle', x: 5485, y: 4371, r: 40 },
    { shape: 'circle', x: 6143, y: 5200, r: 50 },
    { shape: 'circle', x: 6175, y: 5053, r: 57 },
    { shape: 'circle', x: 6006, y: 5278, r: 33 },
    { shape: 'circle', x: 5407, y: 5150, r: 42 },
    { shape: 'circle', x: 5468, y: 5201, r: 57 },
    { shape: 'circle', x: 5239, y: 5632, r: 41 },
    { shape: 'circle', x: 4809, y: 5575, r: 52 },
    { shape: 'circle', x: 5136, y: 5932, r: 38 },
    { shape: 'circle', x: 4640, y: 5292, r: 45 },
    { shape: 'circle', x: 4716, y: 5328, r: 47 },
    { shape: 'circle', x: 4316, y: 5745, r: 53 },
    { shape: 'circle', x: 4205, y: 5795, r: 32 },
    { shape: 'circle', x: 4344, y: 5498, r: 29 },
    { shape: 'circle', x: 4052, y: 5812, r: 46 },
    { shape: 'circle', x: 3600, y: 5360, r: 30 },
    { shape: 'circle', x: 3645, y: 5300, r: 53 },
    { shape: 'circle', x: 3557, y: 5449, r: 54 },
    { shape: 'circle', x: 4520, y: 4316, r: 32 },
    { shape: 'circle', x: 4459, y: 4348, r: 33 },
    { shape: 'circle', x: 3718, y: 4406, r: 36 },
    { shape: 'circle', x: 3787, y: 4481, r: 44 },
    { shape: 'circle', x: 3626, y: 4478, r: 32 },
    { shape: 'circle', x: 4097, y: 4122, r: 34 },
    { shape: 'circle', x: 4015, y: 4048, r: 51 },
    { shape: 'circle', x: 4137, y: 4063, r: 55 },
    { shape: 'circle', x: 4834, y: 3822, r: 46 },
    { shape: 'circle', x: 4750, y: 3867, r: 51 },
    { shape: 'circle', x: 5738, y: 4668, r: 54 },
    { shape: 'circle', x: 5077, y: 5154, r: 29 },
    { shape: 'circle', x: 4886, y: 6028, r: 42 },
    // ── 中环 溪流：西北蜿蜒到东南的一段弧，中间留浅滩 ──
    { shape: 'rect', x: 2902, y: 4058, w: 244, h: 48 },
    { shape: 'rect', x: 2981, y: 3877, w: 190, h: 46 },
    { shape: 'rect', x: 3021, y: 3694, w: 237, h: 43 },
    { shape: 'rect', x: 3129, y: 3520, w: 202, h: 45 },
    { shape: 'rect', x: 3228, y: 3370, w: 248, h: 38 },
    { shape: 'rect', x: 3436, y: 3176, w: 41, h: 169 },
    { shape: 'rect', x: 3599, y: 2837, w: 44, h: 221 },
    { shape: 'rect', x: 3824, y: 2873, w: 47, h: 246 },
    { shape: 'rect', x: 3969, y: 2848, w: 40, h: 168 },
    { shape: 'rect', x: 4737, y: 2689, w: 41, h: 210 },
    { shape: 'rect', x: 4926, y: 2743, w: 42, h: 245 },
    { shape: 'rect', x: 5102, y: 2830, w: 41, h: 247 },
    { shape: 'rect', x: 5266, y: 2913, w: 47, h: 238 },
    { shape: 'rect', x: 5437, y: 2964, w: 46, h: 242 },
    { shape: 'rect', x: 5621, y: 3037, w: 44, h: 161 },
    { shape: 'rect', x: 5821, y: 3025, w: 34, h: 249 },
    { shape: 'rect', x: 6014, y: 3090, w: 36, h: 236 },
    { shape: 'rect', x: 6182, y: 3201, w: 45, h: 217 },
    { shape: 'rect', x: 6257, y: 3432, w: 172, h: 41 },
    { shape: 'rect', x: 6350, y: 3604, w: 196, h: 36 },
    { shape: 'rect', x: 6418, y: 3783, w: 224, h: 36 },
    { shape: 'rect', x: 5724, y: 6436, w: 42, h: 190 },
    { shape: 'rect', x: 4565, y: 6760, w: 42, h: 160 },
    { shape: 'rect', x: 2942, y: 6250, w: 210, h: 42 },
    { shape: 'rect', x: 6724, y: 4613, w: 230, h: 42 },
    { shape: 'rect', x: 4866, y: 2218, w: 42, h: 180 },
    { shape: 'rect', x: 2631, y: 4924, w: 200, h: 42 },
    { shape: 'rect', x: 7089, y: 6041, w: 170, h: 42 },
    // ── 卵石 / 荒石 ──
    { shape: 'circle', x: 6122, y: 3245, r: 29 },
    { shape: 'circle', x: 4941, y: 7055, r: 26 },
    { shape: 'circle', x: 4998, y: 6429, r: 29 },
    { shape: 'circle', x: 3638, y: 2506, r: 27 },
    { shape: 'circle', x: 6957, y: 4902, r: 38 },
    { shape: 'circle', x: 6654, y: 5195, r: 33 },
    { shape: 'circle', x: 6383, y: 3951, r: 36 },
    { shape: 'circle', x: 4442, y: 2364, r: 37 },
    { shape: 'circle', x: 2977, y: 5718, r: 32 },
    { shape: 'circle', x: 3952, y: 3179, r: 33 },
    { shape: 'circle', x: 3877, y: 6476, r: 41 },
    { shape: 'circle', x: 4375, y: 6585, r: 32 },
    { shape: 'circle', x: 3620, y: 3493, r: 41 },
    { shape: 'circle', x: 4884, y: 2711, r: 38 },
    { shape: 'circle', x: 3515, y: 6150, r: 31 },
    { shape: 'circle', x: 2922, y: 4006, r: 25 },
    { shape: 'circle', x: 6996, y: 4001, r: 39 },
    { shape: 'circle', x: 5987, y: 6130, r: 38 },
    { shape: 'circle', x: 7054, y: 4605, r: 40 },
    { shape: 'circle', x: 5305, y: 2837, r: 29 },
    { shape: 'circle', x: 5664, y: 6611, r: 28 },
    { shape: 'circle', x: 7043, y: 4785, r: 29 },
    { shape: 'circle', x: 6804, y: 4139, r: 40 },
    { shape: 'circle', x: 6953, y: 6221, r: 36 },
    { shape: 'circle', x: 5213, y: 2861, r: 24 },
    { shape: 'circle', x: 6533, y: 3863, r: 31 },
    { shape: 'circle', x: 6479, y: 4040, r: 30 },
    { shape: 'circle', x: 4743, y: 6528, r: 41 },
    { shape: 'circle', x: 3967, y: 6868, r: 35 },
    { shape: 'circle', x: 6794, y: 4012, r: 34 },
    { shape: 'circle', x: 2917, y: 5606, r: 26 },
    { shape: 'circle', x: 6811, y: 4993, r: 37 },
    { shape: 'circle', x: 2505, y: 5243, r: 28 },
    { shape: 'circle', x: 4286, y: 2438, r: 26 },
    { shape: 'circle', x: 3725, y: 6440, r: 32 },
    { shape: 'circle', x: 6967, y: 4639, r: 37 },
    { shape: 'circle', x: 4106, y: 6486, r: 40 },
    { shape: 'circle', x: 6833, y: 3639, r: 32 },
    { shape: 'circle', x: 3474, y: 3838, r: 41 },
    { shape: 'circle', x: 3055, y: 5906, r: 29 },
    { shape: 'circle', x: 3607, y: 7091, r: 35 },
    { shape: 'circle', x: 4164, y: 2948, r: 26 },
    { shape: 'circle', x: 5785, y: 3017, r: 40 },
    { shape: 'circle', x: 5413, y: 3262, r: 31 },
    { shape: 'circle', x: 6270, y: 7102, r: 32 },
    { shape: 'circle', x: 4297, y: 7613, r: 45 },
    { shape: 'circle', x: 2295, y: 3871, r: 29 },
    { shape: 'circle', x: 7746, y: 5313, r: 41 },
    { shape: 'circle', x: 2247, y: 4058, r: 43 },
    { shape: 'circle', x: 2440, y: 3959, r: 29 },
    { shape: 'circle', x: 6934, y: 7058, r: 28 },
    { shape: 'circle', x: 3748, y: 7630, r: 53 },
    { shape: 'circle', x: 2013, y: 4335, r: 37 },
    { shape: 'circle', x: 6136, y: 2411, r: 39 },
    { shape: 'circle', x: 7789, y: 6603, r: 42 },
    { shape: 'circle', x: 6659, y: 2575, r: 27 },
    { shape: 'circle', x: 7965, y: 5008, r: 43 },
    { shape: 'circle', x: 7870, y: 5360, r: 47 },
    { shape: 'circle', x: 2658, y: 2968, r: 33 },
    { shape: 'circle', x: 5258, y: 1965, r: 40 },
    { shape: 'circle', x: 5202, y: 1876, r: 40 },
    { shape: 'circle', x: 7394, y: 6987, r: 31 },
    { shape: 'circle', x: 1715, y: 4466, r: 42 },
    { shape: 'circle', x: 3092, y: 2351, r: 41 },
    { shape: 'circle', x: 1987, y: 5754, r: 43 },
    { shape: 'circle', x: 2635, y: 7462, r: 53 },
    { shape: 'circle', x: 7705, y: 6193, r: 38 },
    { shape: 'circle', x: 7360, y: 3358, r: 54 },
    { shape: 'circle', x: 1889, y: 6137, r: 41 },
    { shape: 'circle', x: 5885, y: 2463, r: 51 },
    { shape: 'circle', x: 4551, y: 1525, r: 38 },
    { shape: 'circle', x: 6776, y: 2949, r: 37 },
    { shape: 'circle', x: 4062, y: 1425, r: 27 },
    { shape: 'circle', x: 3470, y: 7807, r: 40 },
    { shape: 'circle', x: 7870, y: 6070, r: 28 },
    { shape: 'circle', x: 7235, y: 3142, r: 39 },
    { shape: 'circle', x: 7737, y: 3757, r: 31 },
    { shape: 'circle', x: 3322, y: 7460, r: 49 },
    { shape: 'circle', x: 1869, y: 5932, r: 31 },
    { shape: 'circle', x: 7840, y: 6596, r: 35 },
    { shape: 'circle', x: 7417, y: 3580, r: 34 },
    { shape: 'circle', x: 3776, y: 1716, r: 44 },
    { shape: 'circle', x: 5661, y: 7313, r: 34 },
    { shape: 'circle', x: 1840, y: 4308, r: 27 },
    { shape: 'circle', x: 2236, y: 4096, r: 49 },
    { shape: 'circle', x: 6231, y: 7333, r: 50 },
    { shape: 'circle', x: 6915, y: 7170, r: 42 },
    { shape: 'circle', x: 6276, y: 7092, r: 36 },
    { shape: 'circle', x: 1949, y: 6161, r: 42 },
    { shape: 'circle', x: 7284, y: 3249, r: 30 },
    { shape: 'circle', x: 5728, y: 1785, r: 53 },
    { shape: 'circle', x: 5026, y: 1549, r: 53 },
    { shape: 'circle', x: 4798, y: 7532, r: 44 },
    { shape: 'circle', x: 7019, y: 6977, r: 31 },
    { shape: 'circle', x: 7125, y: 3422, r: 52 },
    { shape: 'circle', x: 3482, y: 1568, r: 41 },
    // ── 地标：沿古迹带切向铺开的城墙残段，中间留城门豁口 ──
    { shape: 'rect', x: 7568, y: 3589, w: 42, h: 168 },
    { shape: 'rect', x: 7700, y: 3858, w: 42, h: 209 },
    { shape: 'rect', x: 7710, y: 4189, w: 42, h: 188 },
    { shape: 'rect', x: 7816, y: 4816, w: 42, h: 180 },
    { shape: 'rect', x: 7726, y: 5131, w: 42, h: 166 },
    { shape: 'rect', x: 7698, y: 5446, w: 42, h: 164 },
    { shape: 'circle', x: 7747, y: 4197, r: 38 },
    { shape: 'circle', x: 7802, y: 4987, r: 38 },
    // ── 三带 古迹：西北一隅成群的城角，其余零散 ──
    { shape: 'rect', x: 7804, y: 5331, w: 240, h: 40 },
    { shape: 'rect', x: 6457, y: 7228, w: 242, h: 40 },
    { shape: 'rect', x: 2726, y: 7257, w: 278, h: 40 },
    { shape: 'rect', x: 1913, y: 5654, w: 40, h: 266 },
    { shape: 'rect', x: 3187, y: 2352, w: 192, h: 40 },
    { shape: 'rect', x: 4555, y: 1472, w: 40, h: 227 },
    { shape: 'rect', x: 6166, y: 2361, w: 40, h: 265 },
    { shape: 'rect', x: 7198, y: 3748, w: 314, h: 40 },
    { shape: 'rect', x: 1999, y: 4311, w: 280, h: 40 },
    { shape: 'rect', x: 5145, y: 7359, w: 219, h: 40 },
    { shape: 'rect', x: 7669, y: 6026, w: 40, h: 242 },
    { shape: 'rect', x: 5780, y: 7160, w: 40, h: 229 },
    { shape: 'rect', x: 4493, y: 7387, w: 40, h: 278 },
    { shape: 'rect', x: 3506, y: 7513, w: 269, h: 40 },
    { shape: 'rect', x: 2252, y: 6468, w: 275, h: 40 },
    { shape: 'rect', x: 1571, y: 4999, w: 201, h: 40 },
    { shape: 'rect', x: 2227, y: 3531, w: 244, h: 40 },
    { shape: 'rect', x: 2660, y: 2968, w: 255, h: 40 },
    { shape: 'rect', x: 3667, y: 1474, w: 40, h: 188 },
    { shape: 'rect', x: 5434, y: 2055, w: 40, h: 241 },
    { shape: 'rect', x: 6881, y: 2734, w: 40, h: 212 },
    { shape: 'rect', x: 7731, y: 4346, w: 316, h: 40 },
    { shape: 'rect', x: 7568, y: 4982, w: 255, h: 40 },
    { shape: 'rect', x: 7630, y: 5746, w: 284, h: 40 },
    { shape: 'rect', x: 7668, y: 6548, w: 40, h: 255 },
    { shape: 'rect', x: 6796, y: 7058, w: 206, h: 40 },
    { shape: 'rect', x: 5915, y: 7010, w: 242, h: 40 },
    { shape: 'rect', x: 4753, y: 7625, w: 194, h: 40 },
    { shape: 'rect', x: 4087, y: 7424, w: 40, h: 310 },
    { shape: 'rect', x: 3121, y: 7444, w: 40, h: 232 },
    { shape: 'rect', x: 2459, y: 6866, w: 40, h: 196 },
    { shape: 'rect', x: 2082, y: 6026, w: 40, h: 297 },
    { shape: 'rect', x: 1597, y: 5379, w: 244, h: 40 },
    { shape: 'rect', x: 1669, y: 4622, w: 222, h: 40 },
    { shape: 'rect', x: 2341, y: 3869, w: 40, h: 277 },
    { shape: 'rect', x: 2545, y: 3194, w: 40, h: 197 },
    { shape: 'rect', x: 2915, y: 2513, w: 40, h: 282 },
    { shape: 'rect', x: 3356, y: 2024, w: 318, h: 40 },
    { shape: 'rect', x: 3989, y: 1318, w: 277, h: 40 },
    { shape: 'rect', x: 4898, y: 1513, w: 260, h: 40 },
    { shape: 'rect', x: 5654, y: 2277, w: 315, h: 40 },
    { shape: 'rect', x: 6442, y: 2626, w: 204, h: 40 },
    { shape: 'rect', x: 6895, y: 3216, w: 277, h: 40 },
    { shape: 'rect', x: 7672, y: 3889, w: 40, h: 272 },
    // ── 四带 乱石岗：谷壁脚下崩落的碎石，一大带几小 ──
    { shape: 'circle', x: 8244, y: 8343, r: 68 },
    { shape: 'circle', x: 8188, y: 8438, r: 24 },
    { shape: 'circle', x: 8209, y: 8281, r: 28 },
    { shape: 'circle', x: 8357, y: 8345, r: 39 },
    { shape: 'circle', x: 8192, y: 8429, r: 21 },
    { shape: 'circle', x: 9357, y: 4068, r: 54 },
    { shape: 'circle', x: 9298, y: 4168, r: 21 },
    { shape: 'circle', x: 9323, y: 4008, r: 24 },
    { shape: 'circle', x: 722, y: 2289, r: 64 },
    { shape: 'circle', x: 657, y: 2401, r: 38 },
    { shape: 'circle', x: 663, y: 2183, r: 24 },
    { shape: 'circle', x: 635, y: 8418, r: 63 },
    { shape: 'circle', x: 574, y: 8522, r: 27 },
    { shape: 'circle', x: 604, y: 8363, r: 25 },
    { shape: 'circle', x: 5218, y: 8645, r: 58 },
    { shape: 'circle', x: 5158, y: 8748, r: 22 },
    { shape: 'circle', x: 5167, y: 8554, r: 33 },
    { shape: 'circle', x: 5291, y: 8646, r: 20 },
    { shape: 'circle', x: 5181, y: 8707, r: 33 },
    { shape: 'circle', x: 8721, y: 319, r: 60 },
    { shape: 'circle', x: 8675, y: 399, r: 32 },
    { shape: 'circle', x: 8658, y: 207, r: 29 },
    { shape: 'circle', x: 8797, y: 320, r: 21 },
    { shape: 'circle', x: 8302, y: 7696, r: 63 },
    { shape: 'circle', x: 8266, y: 7757, r: 29 },
    { shape: 'circle', x: 8267, y: 7634, r: 20 },
    { shape: 'circle', x: 8370, y: 7697, r: 36 },
    { shape: 'circle', x: 568, y: 3471, r: 57 },
    { shape: 'circle', x: 503, y: 3583, r: 35 },
    { shape: 'circle', x: 534, y: 3411, r: 26 },
    { shape: 'circle', x: 655, y: 3473, r: 33 },
    { shape: 'circle', x: 525, y: 3542, r: 28 },
    { shape: 'circle', x: 8855, y: 7030, r: 52 },
    { shape: 'circle', x: 8791, y: 7138, r: 27 },
    { shape: 'circle', x: 8793, y: 6919, r: 26 },
    { shape: 'circle', x: 8925, y: 7031, r: 39 },
    { shape: 'circle', x: 8804, y: 7113, r: 34 },
    { shape: 'circle', x: 2756, y: 9104, r: 56 },
    { shape: 'circle', x: 2715, y: 9175, r: 38 },
    { shape: 'circle', x: 2712, y: 9024, r: 37 },
    { shape: 'circle', x: 2877, y: 9106, r: 36 },
    { shape: 'circle', x: 2713, y: 9175, r: 21 },
    { shape: 'circle', x: 7186, y: 740, r: 68 },
    { shape: 'circle', x: 7135, y: 827, r: 28 },
    { shape: 'circle', x: 7127, y: 634, r: 36 },
    { shape: 'circle', x: 7299, y: 742, r: 28 },
    { shape: 'circle', x: 1216, y: 2275, r: 51 },
    { shape: 'circle', x: 1151, y: 2387, r: 30 },
    { shape: 'circle', x: 1164, y: 2182, r: 36 },
    { shape: 'circle', x: 9325, y: 5850, r: 66 },
    { shape: 'circle', x: 9271, y: 5942, r: 33 },
    { shape: 'circle', x: 9289, y: 5786, r: 34 },
    { shape: 'circle', x: 9394, y: 5851, r: 39 },
    { shape: 'circle', x: 632, y: 533, r: 74 },
    { shape: 'circle', x: 582, y: 618, r: 30 },
    { shape: 'circle', x: 586, y: 451, r: 23 },
    { shape: 'circle', x: 710, y: 535, r: 38 },
    { shape: 'circle', x: 571, y: 633, r: 24 },
    { shape: 'circle', x: 795, y: 6809, r: 77 },
    { shape: 'circle', x: 747, y: 6891, r: 34 },
    { shape: 'circle', x: 745, y: 6721, r: 24 },
    { shape: 'circle', x: 8524, y: 2146, r: 61 },
    { shape: 'circle', x: 8476, y: 2228, r: 27 },
    { shape: 'circle', x: 8475, y: 2060, r: 40 },
    { shape: 'circle', x: 8594, y: 2162, r: 33 },
    { shape: 'circle', x: 8486, y: 2209, r: 24 },
    { shape: 'circle', x: 998, y: 1983, r: 70 },
    { shape: 'circle', x: 959, y: 2049, r: 38 },
    { shape: 'circle', x: 948, y: 1895, r: 24 },
    { shape: 'circle', x: 1088, y: 1984, r: 24 },
    { shape: 'circle', x: 8338, y: 2429, r: 57 },
    { shape: 'circle', x: 8301, y: 2492, r: 21 },
    { shape: 'circle', x: 8285, y: 2335, r: 40 },
    { shape: 'circle', x: 8461, y: 2431, r: 25 },
    { shape: 'circle', x: 7007, y: 1233, r: 73 },
    { shape: 'circle', x: 6963, y: 1309, r: 27 },
    { shape: 'circle', x: 6971, y: 1170, r: 31 },
    { shape: 'circle', x: 7070, y: 1235, r: 38 },
    { shape: 'circle', x: 6969, y: 1296, r: 26 },
    { shape: 'circle', x: 1028, y: 3135, r: 57 },
    { shape: 'circle', x: 1001, y: 3175, r: 27 },
    { shape: 'circle', x: 974, y: 3039, r: 21 },
    { shape: 'circle', x: 1097, y: 3136, r: 36 },
    { shape: 'circle', x: 999, y: 3173, r: 28 },
    { shape: 'circle', x: 8284, y: 8209, r: 57 },
    { shape: 'circle', x: 8233, y: 8296, r: 20 },
    { shape: 'circle', x: 8238, y: 8128, r: 36 },
    { shape: 'circle', x: 8383, y: 8210, r: 36 },
    { shape: 'circle', x: 8219, y: 8316, r: 32 },
    { shape: 'circle', x: 7900, y: 8865, r: 71 },
    { shape: 'circle', x: 7908, y: 8809, r: 22 },
    { shape: 'circle', x: 7764, y: 8676, r: 40 },
    { shape: 'circle', x: 8083, y: 8815, r: 20 },
    { shape: 'circle', x: 7898, y: 8828, r: 38 },
    { shape: 'circle', x: 1187, y: 3328, r: 71 },
    { shape: 'circle', x: 1155, y: 3383, r: 31 },
    { shape: 'circle', x: 1134, y: 3233, r: 39 },
    { shape: 'circle', x: 1252, y: 3329, r: 20 },
    { shape: 'circle', x: 445, y: 3336, r: 48 },
    { shape: 'circle', x: 396, y: 3421, r: 37 },
    { shape: 'circle', x: 402, y: 3259, r: 40 },
    { shape: 'circle', x: 506, y: 3337, r: 30 },
    { shape: 'circle', x: 6175, y: 8083, r: 73 },
    { shape: 'circle', x: 6126, y: 8166, r: 39 },
    { shape: 'circle', x: 6141, y: 8021, r: 35 },
    { shape: 'circle', x: 6261, y: 8084, r: 34 },
    { shape: 'circle', x: 6125, y: 8166, r: 29 },
    { shape: 'circle', x: 5153, y: 8689, r: 66 },
    { shape: 'circle', x: 5098, y: 8783, r: 30 },
    { shape: 'circle', x: 5098, y: 8592, r: 26 },
    { shape: 'circle', x: 5251, y: 8691, r: 29 },
    { shape: 'circle', x: 5534, y: 8437, r: 68 },
    { shape: 'circle', x: 5493, y: 8507, r: 31 },
    { shape: 'circle', x: 5489, y: 8358, r: 36 },
    { shape: 'circle', x: 2503, y: 1309, r: 55 },
    { shape: 'circle', x: 2471, y: 1364, r: 21 },
    { shape: 'circle', x: 2446, y: 1209, r: 34 },
    { shape: 'circle', x: 2617, y: 1311, r: 26 },
    { shape: 'circle', x: 2471, y: 1362, r: 20 },
    { shape: 'circle', x: 8812, y: 7636, r: 58 },
    { shape: 'circle', x: 8750, y: 7742, r: 28 },
    { shape: 'circle', x: 8771, y: 7563, r: 24 },
    { shape: 'circle', x: 8895, y: 7637, r: 23 },
    { shape: 'circle', x: 8780, y: 7688, r: 30 },
    { shape: 'circle', x: 2137, y: 9072, r: 52 },
    { shape: 'circle', x: 2091, y: 9151, r: 35 },
    { shape: 'circle', x: 2093, y: 8994, r: 30 },
    { shape: 'circle', x: 6377, y: 8398, r: 56 },
    { shape: 'circle', x: 6337, y: 8467, r: 27 },
    { shape: 'circle', x: 6315, y: 8288, r: 40 },
    { shape: 'circle', x: 6451, y: 8399, r: 27 },
    { shape: 'circle', x: 9042, y: 5153, r: 47 },
    { shape: 'circle', x: 8979, y: 5259, r: 28 },
    { shape: 'circle', x: 8980, y: 5043, r: 32 },
    { shape: 'circle', x: 9115, y: 5154, r: 38 },
    { shape: 'circle', x: 8221, y: 8495, r: 50 },
    { shape: 'circle', x: 8061, y: 8826, r: 23 },
    { shape: 'circle', x: 8028, y: 8370, r: 40 },
    { shape: 'circle', x: 8221, y: 8549, r: 30 },
    { shape: 'circle', x: 788, y: 3702, r: 51 },
    { shape: 'circle', x: 742, y: 3781, r: 31 },
    { shape: 'circle', x: 745, y: 3625, r: 25 },
    { shape: 'circle', x: 906, y: 3704, r: 24 },
    { shape: 'circle', x: 4908, y: 482, r: 69 },
    { shape: 'circle', x: 4861, y: 399, r: 28 },
    { shape: 'circle', x: 5027, y: 484, r: 35 },
    { shape: 'circle', x: 3049, y: 8887, r: 58 },
    { shape: 'circle', x: 2988, y: 8993, r: 27 },
    { shape: 'circle', x: 3016, y: 8827, r: 36 },
    { shape: 'circle', x: 3150, y: 8889, r: 34 },
    { shape: 'circle', x: 2985, y: 8993, r: 24 },
    { shape: 'circle', x: 6828, y: 8974, r: 48 },
    { shape: 'circle', x: 6786, y: 9046, r: 38 },
    { shape: 'circle', x: 6791, y: 8908, r: 20 },
    { shape: 'circle', x: 6916, y: 8975, r: 21 },
    { shape: 'circle', x: 6769, y: 9071, r: 27 },
    { shape: 'circle', x: 9153, y: 4771, r: 68 },
    { shape: 'circle', x: 9112, y: 4841, r: 32 },
    { shape: 'circle', x: 9122, y: 4715, r: 30 },
    { shape: 'circle', x: 9241, y: 4772, r: 23 },
    { shape: 'circle', x: 9093, y: 4870, r: 25 },
    { shape: 'circle', x: 8734, y: 785, r: 76 },
    { shape: 'circle', x: 8682, y: 873, r: 32 },
    { shape: 'circle', x: 8704, y: 731, r: 36 },
    { shape: 'circle', x: 8846, y: 787, r: 35 },
    { shape: 'circle', x: 5076, y: 8534, r: 61 },
    { shape: 'circle', x: 5025, y: 8623, r: 21 },
    { shape: 'circle', x: 5041, y: 8472, r: 38 },
    { shape: 'circle', x: 7622, y: 1218, r: 48 },
    { shape: 'circle', x: 7575, y: 1297, r: 25 },
    { shape: 'circle', x: 7586, y: 1154, r: 32 },
    { shape: 'circle', x: 7731, y: 1220, r: 31 },
    { shape: 'circle', x: 7582, y: 1283, r: 33 },
    { shape: 'circle', x: 8409, y: 1091, r: 55 },
    { shape: 'circle', x: 8356, y: 1182, r: 37 },
    { shape: 'circle', x: 8346, y: 980, r: 36 },
    { shape: 'circle', x: 8507, y: 1093, r: 38 },
    { shape: 'circle', x: 9225, y: 579, r: 58 },
    { shape: 'circle', x: 9190, y: 639, r: 25 },
    { shape: 'circle', x: 9162, y: 467, r: 31 },
    { shape: 'circle', x: 9314, y: 580, r: 23 },
    { shape: 'circle', x: 9187, y: 641, r: 34 },
    { shape: 'circle', x: 9041, y: 2580, r: 61 },
    { shape: 'circle', x: 9005, y: 2642, r: 35 },
    { shape: 'circle', x: 9002, y: 2510, r: 32 },
    { shape: 'circle', x: 9150, y: 2581, r: 29 },
    { shape: 'circle', x: 733, y: 948, r: 61 },
    { shape: 'circle', x: 683, y: 1033, r: 35 },
    { shape: 'circle', x: 686, y: 865, r: 29 },
    { shape: 'circle', x: 837, y: 950, r: 39 },
    { shape: 'circle', x: 688, y: 1022, r: 28 },
    { shape: 'circle', x: 8907, y: 7152, r: 47 },
    { shape: 'circle', x: 8853, y: 7244, r: 29 },
    { shape: 'circle', x: 8857, y: 7063, r: 28 },
  ],
}

export function cellOf(x: number, y: number): Cell {
  // 非有限世界坐标（坏快照/坏读数）量化后会得到 NaN/Infinity 格子。
  // 必须给一个**有限但在图外**的哨兵格 (-1,-1)：给 (0,0) 虽然也是有限格，
  // 但那格是可通行的，clampToWalkable 会据此原样返回坏坐标，把实体毒成 NaN；
  // (-1,-1) 让 inBounds 为假，下游照旧夹到出生点
  if (!Number.isFinite(x) || !Number.isFinite(y)) return { cx: -1, cy: -1 }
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
export function worldLineOfSight(g: Grid, from: Waypoint, to: Waypoint): boolean {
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
  // 非有限端点来自坏快照或未受信任的命令：cellOf 会把它们变成 (-1,-1)，
  // 钳位也救不回 NaN。旧实现会据此吐出「起点在障碍里 -> 直奔落点」的短路，
  // 等于把非法坐标的实体凭空传送。宁可返回空路径，这一步不走。
  if (!Number.isFinite(fromX) || !Number.isFinite(fromY)
    || !Number.isFinite(toX) || !Number.isFinite(toY)) return []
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
