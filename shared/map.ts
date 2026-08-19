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
 * 巴郡东郊 —— 《QQ三国》蜀国初级区，1~3 级新手练级地图。
 * 平台是手写的 AABB，不引入 Tiled。
 *
 * 高度分两级，配合 GRAVITY=1800 / JUMP_VELOCITY=-800（离散峰值 ≈171 px）：
 *   低台 110~125 px —— 从主地面一跳直上，余量 46~61 px
 *   高台 225~235 px —— 从地面一跳够不到，必须踩着左边的低台再跳一次，
 *                      第二跳只需爬 115 px，余量 56 px
 * 每处「低台 → 高台」的水平缺口统一留 60 px：
 *   爬升 115 px 时，起跳后仍高于 115 px 的最晚时刻 t2≈0.709 s，
 *   最慢职业豪杰 180 px/s 在这段时间里能横移 ≈127 px，60 px 的缝有一倍余量。
 */
export const BAJUN_EAST: MapDef = {
  id: 'bajun_east',
  name: '巴郡东郊',
  width: 3000,
  height: VIEW_H,
  spawnX: 120,
  spawnY: GROUND_Y - 120,
  platforms: [
    // 主地面，贯穿全图，实心
    { x: 0, y: GROUND_Y, w: 3000, h: 80 },
    // 左段：低台 420~720，高台 780~1000，缝 60
    { x: 420, y: GROUND_Y - 115, w: 300, h: 20, oneWay: true },
    { x: 780, y: GROUND_Y - 230, w: 220, h: 20, oneWay: true },
    // 中段：低台 1150~1450，高台 1510~1750，缝 60
    { x: 1150, y: GROUND_Y - 120, w: 300, h: 20, oneWay: true },
    { x: 1510, y: GROUND_Y - 235, w: 240, h: 20, oneWay: true },
    // 右段：低台 1900~2150，高台 2210~2490，缝 60
    { x: 1900, y: GROUND_Y - 110, w: 250, h: 20, oneWay: true },
    { x: 2210, y: GROUND_Y - 225, w: 280, h: 20, oneWay: true },
    // 收尾的单级低台
    { x: 2640, y: GROUND_Y - 125, w: 240, h: 20, oneWay: true },
  ],
}
