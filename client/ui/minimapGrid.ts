import { MAP_H, MAP_W } from '../../shared/constants'
import type { Rect } from './hudLayout'
import { GRID_CELL, gridCenter } from './mapScaleGrid'

/**
 * 小地图上的方格几何：内部分隔线与单格矩形，与 A1-H8 编号同一套格宽。纯函数，不碰 Phaser。
 *
 * 为什么要：小地图画着全图，格号只在世界地图上标得清。这里给出同样的格线与某一格的框，
 * 让小地图也能指着「B4」说位置。
 *
 * 口径：小地图是全图的正投影，x 与 y 各按 rect.w / MAP_W、rect.h / MAP_H 缩放。
 * 坏小地图框返回空线组 / null。
 */

export interface MiniGridLines {
  /** 内部竖线的像素 x，自西向东 */
  xs: number[]
  /** 内部横线的像素 y，自北向南 */
  ys: number[]
}

export interface CellRect {
  x: number
  y: number
  w: number
  h: number
}

function validRect(rect: Rect): boolean {
  return !!rect
    && Number.isFinite(rect.x) && Number.isFinite(rect.y)
    && Number.isFinite(rect.w) && rect.w > 0
    && Number.isFinite(rect.h) && rect.h > 0
}

export function minimapGridLines(rect: Rect): MiniGridLines {
  if (!validRect(rect)) return { xs: [], ys: [] }
  const sX = rect.w / MAP_W
  const sY = rect.h / MAP_H
  const xs: number[] = []
  const ys: number[] = []
  for (let k = 1; k * GRID_CELL < MAP_W; k++) xs.push(rect.x + k * GRID_CELL * sX)
  for (let k = 1; k * GRID_CELL < MAP_H; k++) ys.push(rect.y + k * GRID_CELL * sY)
  return { xs, ys }
}

/** 某一格（如 A1）在小地图上的矩形；非法编号或坏小地图框为 null */
export function minimapGridCell(ref: unknown, rect: Rect): CellRect | null {
  if (!validRect(rect)) return null
  const c = gridCenter(ref)
  if (!c) return null
  const sX = rect.w / MAP_W
  const sY = rect.h / MAP_H
  return {
    x: rect.x + (c.x - GRID_CELL / 2) * sX,
    y: rect.y + (c.y - GRID_CELL / 2) * sY,
    w: GRID_CELL * sX,
    h: GRID_CELL * sY,
  }
}
