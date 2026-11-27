/**
 * 地图分块读数：格边长、格数与总块数，全部从 constants 现算。
 */
import { CELL, GRID_W, GRID_H } from '../constants'

export function mapTileGuide() {
  const tiles = GRID_W * GRID_H
  return {
    cell: CELL,
    gridW: GRID_W,
    gridH: GRID_H,
    tiles: Number.isSafeInteger(tiles) ? tiles : 0,
  }
}
