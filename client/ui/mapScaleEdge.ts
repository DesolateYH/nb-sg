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

export type EdgeSide = 'north' | 'south' | 'west' | 'east'

export interface NearestEdge {
  side: EdgeSide
  dist: number
}

/** 离玩家最近的那条边；并列时按 北、南、西、东 的顺序取先出现者。非有限坐标返回 null */
export function nearestEdge(x: number, y: number): NearestEdge | null {
  const g = edgeGaps(x, y)
  if (!g) return null
  const order: EdgeSide[] = ['north', 'south', 'west', 'east']
  let best: NearestEdge = { side: 'north', dist: g.north }
  for (const side of order) {
    if (g[side] < best.dist) best = { side, dist: g[side] }
  }
  return best
}

const SIDE_LABEL: Record<EdgeSide, string> = { north: '北', south: '南', west: '西', east: '东' }

const NS_LABEL: Record<'north' | 'south', string> = { north: '北', south: '南' }
const EW_LABEL: Record<'west' | 'east', string> = { west: '西', east: '东' }

/** 「贴着西北角」：同时贴着两条边（距离不超过 margin）时说出角名；否则空串 */
export function edgeCornerText(x: number, y: number, margin: number): string {
  if (!Number.isFinite(margin) || margin < 0) return ''
  const g = edgeGaps(x, y)
  if (!g) return ''
  const ns = g.north <= margin ? 'north' : g.south <= margin ? 'south' : null
  const ew = g.west <= margin ? 'west' : g.east <= margin ? 'east' : null
  if (!ns || !ew) return ''
  return `贴着${EW_LABEL[ew]}${NS_LABEL[ns]}角`
}

/** 「离北 300 · 南 9300 · 西 120 · 东 9480 步」：四条边各离多远，取整；坏坐标为空串 */
export function edgeGapsText(x: number, y: number): string {
  const g = edgeGaps(x, y)
  if (!g) return ''
  return `离北 ${Math.round(g.north)} · 南 ${Math.round(g.south)} · 西 ${Math.round(g.west)} · 东 ${Math.round(g.east)} 步`
}

/** 离最近边不超过 within 步时写「离东边 600 步」，否则返回空串（不打扰）。坏输入同样空串 */
export function edgeHintText(x: number, y: number, within: number): string {
  if (!Number.isFinite(within) || within < 0) return ''
  const n = nearestEdge(x, y)
  if (!n || n.dist > within) return ''
  return `离${SIDE_LABEL[n.side]}边 ${Math.round(n.dist)} 步`
}
