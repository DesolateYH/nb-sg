import { VIEW_H } from './constants'

export interface Platform {
  x: number
  y: number
  w: number
  h: number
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
 * 平台是手写的实心 AABB，不引入 Tiled。
 */
export const BAJUN_EAST: MapDef = {
  id: 'bajun_east',
  name: '巴郡东郊',
  width: 3000,
  height: VIEW_H,
  spawnX: 120,
  spawnY: GROUND_Y - 120,
  platforms: [
    // 主地面，贯穿全图
    { x: 0, y: GROUND_Y, w: 3000, h: 80 },
    // 左段高台
    { x: 420, y: GROUND_Y - 130, w: 260, h: 20 },
    { x: 780, y: GROUND_Y - 240, w: 200, h: 20 },
    // 中段
    { x: 1150, y: GROUND_Y - 120, w: 300, h: 20 },
    { x: 1560, y: GROUND_Y - 220, w: 240, h: 20 },
    { x: 1900, y: GROUND_Y - 130, w: 220, h: 20 },
    // 右段
    { x: 2250, y: GROUND_Y - 200, w: 280, h: 20 },
    { x: 2640, y: GROUND_Y - 110, w: 240, h: 20 },
  ],
}
