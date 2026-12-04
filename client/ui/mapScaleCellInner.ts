import { MAP_H, MAP_W } from '../../shared/constants'
import { GRID_CELL } from './mapScaleGrid'

/**
 * 格内九宫方位：一格（GRID_CELL 见方）再三等分成九块，说出坐标落在格内哪一块。
 * 纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：只说「B4 格」还不够定位，玩家要知道是格子的哪个角，
 * 才好说「去 B4 的东北角」。与 mapScaleGrid 的格号同一口径：越界坐标夹回边上的格，
 * 格内偏移也夹到边上（越出图的点落在最靠边的那一块）。
 *
 * ⚠ 三等分与「格内东北角」等说法是 demo 自创，官方图没有格内方位。
 */

const COLS = Math.round(MAP_W / GRID_CELL)
const ROWS = Math.round(MAP_H / GRID_CELL)

/** 行（自北向南）× 列（自西向东）的九个名字 */
const NAMES: readonly (readonly string[])[] = [
  ['西北角', '北边', '东北角'],
  ['西边', '正中', '东边'],
  ['西南角', '南边', '东南角'],
]

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v))
}

/** 单轴上的三分档（0/1/2）：先按格夹回图内，再算格内偏移 */
function thirdOf(v: number, cells: number): number {
  const cell = clamp(Math.floor(v / GRID_CELL), 0, cells - 1)
  // 乘 3 再除，三等分的分界落在整数上，不靠浮点除法凑
  return clamp(Math.floor(((v - cell * GRID_CELL) * 3) / GRID_CELL), 0, 2)
}

/** 坐标在所在格内的九宫方位，如「格内东北角」「格内正中」；非有限坐标返回空串 */
export function cellInnerText(x: number, y: number): string {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return ''
  const col = thirdOf(x, COLS)
  const row = thirdOf(y, ROWS)
  return `格内${NAMES[row][col]}`
}
