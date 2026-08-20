import { VIEW_H } from './constants'

export interface Platform {
  x: number
  y: number
  w: number
  h: number
  /**
   * 单向平台：只有「从上方落下」才会被接住，向上跳可以直接穿过去，侧面也不挡人。
   * 空中的小台子都设成单向，否则站在台子底下起跳会一头撞在台子背面被顶回地面，
   * 横版动作游戏里这是典型的卡人手感。主地面必须保持实心（不填这个字段）。
   */
  oneWay?: boolean
}

export interface MapDef {
  id: string
  name: string
  width: number
  height: number
  spawnX: number
  spawnY: number
  platforms: Platform[]
}

const GROUND_Y = VIEW_H - 80

/**
 * 三段地貌的 x 区间。渲染层据此给平台挑材质、给背景挑内容。
 * 只是「x 落在哪一段」的查表，不参与碰撞——碰撞只认 platforms 里的 AABB。
 */
export type Terrain = 'bamboo' | 'creek' | 'ruins'

export const TERRAIN_BANDS: { terrain: Terrain; from: number; to: number }[] = [
  { terrain: 'bamboo', from: 0, to: 1500 },
  { terrain: 'creek', from: 1500, to: 2900 },
  { terrain: 'ruins', from: 2900, to: 4200 },
]

/** x 落在哪一段地貌里；超出范围按最近的一段算 */
export function terrainAt(x: number): Terrain {
  for (const b of TERRAIN_BANDS) {
    if (x < b.to) return b.terrain
  }
  return TERRAIN_BANDS[TERRAIN_BANDS.length - 1].terrain
}

/**
 * 巴郡东郊 —— 《QQ三国》蜀国初级区，1~3 级新手练级地图。
 * 平台是手写的 AABB，不引入 Tiled。
 *
 * 地貌按原作从左到右分三段（官方资料站把巴郡地形标为「古迹」，植被是川东竹林）：
 *   竹林坡  300~1400   土台
 *   溪谷木栈 1700~2820  木栈道
 *   古迹残垣 3000~4050  石阶与断墙
 * 段与段之间留大段平地，给怪物巡逻和视觉呼吸。
 *
 * 高度分两级，配合 GRAVITY=1800 / JUMP_VELOCITY=-800（离散峰值 ≈171 px）：
 *   低台 110~125 px —— 从主地面一跳直上，余量 46~61 px
 *   高台 225~235 px —— 从地面一跳够不到（落差 > 147.8 px 的可达上限），
 *                      必须踩着左边的低台再跳一次，第二跳只爬 115 px
 * 每处「低台 → 高台」的水平缺口统一 70 px：
 *   爬升 115 px 时，起跳后仍高于 115 px 的最晚时刻 t2≈0.709 s，
 *   最慢职业豪杰 180 px/s 在这段时间里能横移 ≈127 px，70 px 的缝留 57 px 余量。
 *
 * 反向链接是刻意排除的——每块高台只有它左边那块低台够得着，
 * 否则 tests/sim.jump.test.ts 的 BFS 可能选中右边的低台当中转，
 * 而积分仿真是朝右起跳的，会朝着反方向跳出去：
 *   P3 → P2 缝 110 > 89.4（爬 110 的横移窗口 129.4 − 余量 40）
 *   P6 → P5 缝 130 > 92.9（爬 100 的横移窗口 132.9 − 余量 40）
 *   P9 → P8 缝 130 > 85.6（爬 120 的横移窗口 125.6 − 余量 40）
 *
 * 另外两处对坐标敏感、改布局时容易踩的坑，见
 * docs/superpowers/specs/2026-08-20-bajun-east-terrain-design.md 第 4.1 节：
 *   1. 离地最矮的那块空中平台（这里是 P4）往左 400 px 必须是空地，
 *      否则「跳不上去时会干净地落回地面」那条测试会落在别的台子上。
 *   2. 每块「一跳直上」平台的助跑起跳点（约 x−92）必须在左邻平台右缘之外，
 *      否则上升途中一头撞在左邻平台的底面上。
 */
export const BAJUN_EAST: MapDef = {
  id: 'bajun_east',
  name: '巴郡东郊',
  width: 4200,
  height: VIEW_H,
  spawnX: 120,
  spawnY: GROUND_Y - 120,
  platforms: [
    // 主地面，贯穿全图，实心。必须是 platforms[0]（多处按下标取地面）
    { x: 0, y: GROUND_Y, w: 4200, h: 80 },

    // ── 竹林坡：土台 ────────────────────────────────────────────
    // P1 低台 420~720，P2 高台 790~1030，缝 70
    { x: 420, y: GROUND_Y - 115, w: 300, h: 20, oneWay: true },
    { x: 790, y: GROUND_Y - 230, w: 240, h: 20, oneWay: true },
    // P3 下坡侧的独立低台，与 P2 拉开 110 px 断掉反向链接
    { x: 1140, y: GROUND_Y - 120, w: 220, h: 20, oneWay: true },

    // ── 溪谷木栈：木栈道 ────────────────────────────────────────
    // P4 低栈 1800~2080，P5 高栈 2150~2410，缝 70
    { x: 1800, y: GROUND_Y - 110, w: 280, h: 20, oneWay: true },
    { x: 2150, y: GROUND_Y - 225, w: 260, h: 20, oneWay: true },
    // P6 对岸低栈，与 P5 拉开 130 px
    { x: 2540, y: GROUND_Y - 125, w: 260, h: 20, oneWay: true },

    // ── 古迹残垣：石阶与断墙 ────────────────────────────────────
    // P7 石阶 3050~3330，P8 残墙顶 3400~3700（全图最高），缝 70
    { x: 3050, y: GROUND_Y - 120, w: 280, h: 20, oneWay: true },
    { x: 3400, y: GROUND_Y - 235, w: 300, h: 20, oneWay: true },
    // P9 收尾的断碑台
    { x: 3830, y: GROUND_Y - 115, w: 200, h: 20, oneWay: true },
  ],
}
