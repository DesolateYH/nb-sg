import { MAP_H, MAP_W } from '../../shared/constants'
import type { Rect } from './hudLayout'

/**
 * 小地图上的**守关精英点**。**纯函数**，不碰 Phaser，可在 node 单测。
 *
 * 为什么要：小地图把怪都画成同一种红点，可守关精英是「往谷壁走」的理由、
 * 是全图最该标出来的目标 —— 混在一群红点里读不出哪只是 BOSS。
 * 这里把快照里**活着**的精英单独挑出来给画法层（画成暗红菱形，和全屏地图
 * 的精英标记同一套色），只产坐标，不碰画法。
 *
 * 坐标投影后夹进小地图方框；坏坐标的怪跳过（和 miniBlipPoint 同一条规矩，
 * 越界的点画到方框外会压住 HUD 面板）。坏方框返回空数组。
 */
export interface EliteBlip { x: number; y: number }

export function eliteMiniBlips(
  mobs: readonly { x: number; y: number; elite: boolean; dead: boolean }[],
  rect: Rect,
): EliteBlip[] {
  if (!Array.isArray(mobs) || !rect
    || !Number.isFinite(rect.x) || !Number.isFinite(rect.y)
    || !Number.isFinite(rect.w) || rect.w <= 0
    || !Number.isFinite(rect.h) || rect.h <= 0) return []
  const right = rect.x + rect.w
  const bottom = rect.y + rect.h
  if (!Number.isFinite(right) || !Number.isFinite(bottom)) return []
  const out: EliteBlip[] = []
  for (const m of mobs) {
    if (!m || m.elite !== true || m.dead === true) continue
    if (!Number.isFinite(m.x) || !Number.isFinite(m.y)) continue
    const x = rect.x + (m.x / MAP_W) * rect.w
    const y = rect.y + (m.y / MAP_H) * rect.h
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue
    out.push({
      x: Math.min(right, Math.max(rect.x, x)),
      y: Math.min(bottom, Math.max(rect.y, y)),
    })
  }
  return out
}
