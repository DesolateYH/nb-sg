import { MAP_H, MAP_W } from '../../shared/constants'
import type { MapLayout } from './worldMap'

/**
 * 全屏地图的**缩放视口**：纯数据，只算「放大后看到世界的哪一块」，不碰画法。
 *
 * 为什么要：全屏地图把 9600 的图塞进 562 的方框，远处驿站只有两个像素；
 * 放大（zoom>1）才能读清局部。视口用世界坐标表示（wx0/wy0 左上角 + span
 * 边长），画法层照它决定底图烤多大、点投到哪。
 *
 * ⚠ demo 自创：官方地图没有这种自由缩放（原作是横版固定视角）。
 */
export interface ZoomViewport {
  /** 视口左上角的世界坐标 */
  wx0: number
  wy0: number
  /** 视口边长（世界单位）；整个世界是 MAP_W × MAP_H 的正方形 */
  span: number
}

export function worldMapZoomLayout(
  _base: MapLayout, zoom: number, focusX: number, focusY: number,
): ZoomViewport {
  // zoom 至少 1（缩小到整图以外没意义），非有限按 1
  const z = Number.isFinite(zoom) ? Math.max(1, zoom) : 1
  const span = Math.min(MAP_W, MAP_H) / z
  // 焦点非法时落在整图中心
  const fx = Number.isFinite(focusX) ? focusX : MAP_W / 2
  const fy = Number.isFinite(focusY) ? focusY : MAP_H / 2
  // 视口夹在图内：贴边时不露出图外
  const wx0 = Math.min(MAP_W - span, Math.max(0, fx - span / 2))
  const wy0 = Math.min(MAP_H - span, Math.max(0, fy - span / 2))
  return { wx0, wy0, span }
}
