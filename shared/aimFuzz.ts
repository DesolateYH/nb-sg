/**
 * 点地落点的溢出 fuzz 支撑层（纯函数，不碰 DOM / 协议 / 存档）。
 *
 * 既有 shared/aim.ts 的 clampToRange 已经用「先按最大分量缩放再求长度」挡住了
 * 大坐标平方溢出。这一层不重写那条权威规则，只补三件事：
 *   1. 一个同样抗溢出的「距离」读数，供 fuzz 断言落点确实被夹在射程内；
 *   2. 地图尺寸净化，坏 map 不把落点算成 NaN；
 *   3. 落点包装 + 审计用的不变量判定，全部委托 clampToRange，口径不漂移。
 *
 * ⚠ 默认地图尺寸与阈值都是 demo 自创；权威夹取规则仍在 shared/aim.ts。
 */
import { clampToRange } from './aim'
import type { MapDef } from './map'

export interface AimMap {
  width: number
  height: number
}

/** 坏地图尺寸退化成 9600×9600（旧图边长），不给 NaN / 负数进夹取。 */
export function normalizeAimMap(map: AimMap | null | undefined): AimMap {
  const w = map && Number.isFinite(map.width) && map.width > 0 ? map.width : 9600
  const h = map && Number.isFinite(map.height) && map.height > 0 ? map.height : 9600
  return { width: w, height: h }
}

/**
 * 抗溢出的欧氏距离。先按最大分量缩到 1 附近再求长度，避免 dx²+dy² 溢出；
 * 非有限分量归 0，结果仍溢出时封顶到 Number.MAX_VALUE。
 */
export function aimDistance(dx: number, dy: number): number {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return 0
  const s = Math.max(Math.abs(dx), Math.abs(dy))
  if (s === 0) return 0
  const n = Math.hypot(dx / s, dy / s)
  const d = s * n
  if (!Number.isFinite(d)) return Number.MAX_VALUE
  return d
}

/**
 * 落点包装：地图尺寸先净化，剩下的夹取完全委托权威 clampToRange。
 * 这样 fuzz 断言与服务端 / 特效画的是同一条规则，不会出现两套口径。
 */
export function aimLanding(
  map: AimMap | null | undefined,
  px: number, py: number, facing: number, range: number,
  tx?: number, ty?: number,
): { x: number; y: number } {
  return clampToRange(normalizeAimMap(map), px, py, facing, range, tx, ty)
}

/** 落点是否有限且落在图内（含边界）。 */
export function aimLandingInBounds(
  map: AimMap | null | undefined, point: { x: number; y: number } | null | undefined,
): boolean {
  if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) return false
  const m = normalizeAimMap(map)
  return point.x >= 0 && point.x <= m.width && point.y >= 0 && point.y <= m.height
}
