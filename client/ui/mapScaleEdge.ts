import { MAP_H, MAP_W } from '../../shared/constants'

/**
 * 玩家到全图四条边的距离（世界单位）。纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：小地图和世界地图只画了边界，玩家看不出自己离「图的哪一边」还有多远。
 * 给出四个方向的距离，才能说「离北边 300 步」这类读数。
 *
 * 口径：north 是到 y=0 的距离，south 是到 y=MAP_H，west 是到 x=0，east 是到 x=MAP_W。
 * 越界坐标先夹回图内，距离不为负；非有限坐标返回 null（不伪造方位）。
 */
export interface EdgeGaps {
  north: number
  south: number
  west: number
  east: number
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v))
}

export function edgeGaps(x: number, y: number): EdgeGaps | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  const cx = clamp(x, 0, MAP_W)
  const cy = clamp(y, 0, MAP_H)
  return {
    north: cy,
    south: MAP_H - cy,
    west: cx,
    east: MAP_W - cx,
  }
}
