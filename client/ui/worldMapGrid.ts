import { MAP_H, MAP_W } from '../../shared/constants'
import { GRID_CELL } from './mapScaleGrid'
import { toMap, type MapLayout } from './worldMap'

/**
 * 世界地图上的方格线：与 mapScaleGrid 的 A1-H8 编号同一套 1200 步格宽。纯函数，不碰 Phaser。
 *
 * 为什么要：编号「B4」只有叠在地图上才看得出是哪一格。这里只给出内部分隔线的屏幕坐标，
 * 四边不画（边框由地图本身画）。画法在 GameScene / WorldMapView 里做。
 *
 * ⚠ 线的粗细与颜色不在这里定。
 */

export interface GridLines {
  /** 内部竖线的屏幕 x，自西向东 */
  xs: number[]
  /** 内部横线的屏幕 y，自北向南 */
  ys: number[]
}

export function worldMapGridLines(l: MapLayout): GridLines {
  const xs: number[] = []
  const ys: number[] = []
  for (let k = 1; k * GRID_CELL < MAP_W; k++) xs.push(toMap(k * GRID_CELL, 0, l).x)
  for (let k = 1; k * GRID_CELL < MAP_H; k++) ys.push(toMap(0, k * GRID_CELL, l).y)
  return { xs, ys }
}

export interface GridLabel {
  /** 方格编号，如 B4 */
  ref: string
  /** 该格中心的屏幕坐标 */
  x: number
  y: number
}

/** 每格一个编号标注点，取格中心投影；共 8×8 = 64 格 */
export function worldMapGridLabels(l: MapLayout): GridLabel[] {
  const out: GridLabel[] = []
  const cols = Math.round(MAP_W / GRID_CELL)
  const rows = Math.round(MAP_H / GRID_CELL)
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const wx = c * GRID_CELL + GRID_CELL / 2
      const wy = r * GRID_CELL + GRID_CELL / 2
      const p = toMap(wx, wy, l)
      out.push({ ref: `${String.fromCharCode(65 + c)}${r + 1}`, x: p.x, y: p.y })
    }
  }
  return out
}
