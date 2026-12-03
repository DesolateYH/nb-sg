import { MAP_H, MAP_W } from '../../shared/constants'
import type { Rect } from './hudLayout'

/**
 * 小地图上的一次点选换算成世界坐标。纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：玩家在小地图上点一处，想知道那是全图的哪里。把点击的像素按小地图框
 * 的比例换回世界坐标，后面的格号、方位、距离读数都以它为起点。
 *
 * 口径：点在框外的部分夹回框边，即夹回全图边上；坏输入或坏框返回 null。
 */

export interface WorldPoint {
  x: number
  y: number
}

export function minimapToWorld(px: number, py: number, rect: Rect): WorldPoint | null {
  if (!rect) return null
  if (!Number.isFinite(rect.x) || !Number.isFinite(rect.y)) return null
  if (!Number.isFinite(rect.w) || rect.w <= 0 || !Number.isFinite(rect.h) || rect.h <= 0) return null
  if (!Number.isFinite(px) || !Number.isFinite(py)) return null
  const u = Math.min(1, Math.max(0, (px - rect.x) / rect.w))
  const v = Math.min(1, Math.max(0, (py - rect.y) / rect.h))
  return { x: u * MAP_W, y: v * MAP_H }
}
