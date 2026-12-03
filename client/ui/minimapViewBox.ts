import { MAP_H, MAP_W } from '../../shared/constants'
import type { Rect } from './hudLayout'

/**
 * 小地图上「当前画面」的框：把镜头所见的世界矩形按小地图比例画进小地图框。纯函数，不碰 Phaser。
 *
 * 为什么要：小地图画着整张图，玩家却看不出自己的屏幕正对着哪一块。画一个框，
 * 就知道「画面外的怪在框的哪一侧」。
 *
 * 口径：视口越出全图的部分裁在小地图框内；坏输入返回零尺寸框（0,0,0,0），不伪造位置。
 */

export interface ViewBox {
  x: number
  y: number
  w: number
  h: number
}

const ZERO: ViewBox = { x: 0, y: 0, w: 0, h: 0 }

function finiteAll(...vs: number[]): boolean {
  return vs.every((v) => Number.isFinite(v))
}

/** 视口（世界左上角 camX/camY，宽 viewW 高 viewH）在小地图 rect 中的框 */
export function minimapViewRect(
  rect: Rect, camX: number, camY: number, viewW: number, viewH: number,
): ViewBox {
  if (!rect || !finiteAll(rect.x, rect.y, rect.w, rect.h)) return ZERO
  if (rect.w <= 0 || rect.h <= 0) return ZERO
  if (!finiteAll(camX, camY, viewW, viewH) || viewW <= 0 || viewH <= 0) return ZERO
  const sX = rect.w / MAP_W
  const sY = rect.h / MAP_H
  const left = Math.min(rect.w, Math.max(0, camX * sX))
  const right = Math.min(rect.w, Math.max(0, (camX + viewW) * sX))
  const top = Math.min(rect.h, Math.max(0, camY * sY))
  const bottom = Math.min(rect.h, Math.max(0, (camY + viewH) * sY))
  return { x: rect.x + left, y: rect.y + top, w: right - left, h: bottom - top }
}
