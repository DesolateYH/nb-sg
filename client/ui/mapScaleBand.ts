import { CENTER_X, CENTER_Y, RING_INNER, RING_MID, RING_OUTER } from '../../shared/constants'
import { ringAt, ringRadiusAt, type Terrain } from '../../shared/map'
import { bandMarks } from './worldMap'

/**
 * 玩家到外一带边界还有多远。纯函数，不碰 Phaser / DOM。
 *
 * 为什么要：四带的边界是不规则瓣状，玩家走着走着不知道自己离「下一带」还差多少步。
 * 按 ringAt 同样的半径口径（ringRadiusAt）算同方位的边界距离，读数与真实跨带一致。
 *
 * 口径：只看「往外」的下一带；乱石岗（最外带）之外没有下一带，返回 null。
 */

const OUTWARD: Partial<Record<Terrain, { next: Terrain; base: number }>> = {
  bamboo: { next: 'creek', base: RING_INNER },
  creek: { next: 'ruins', base: RING_MID },
  ruins: { next: 'scree', base: RING_OUTER },
}

export interface BandGap {
  /** 外一带的地带名（与 ringAt 同口径） */
  next: Terrain
  /** 到该边界的世界距离，不为负 */
  dist: number
}

export function nextBandGap(x: number, y: number): BandGap | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  const step = OUTWARD[ringAt(x, y)]
  if (!step) return null
  const dx = x - CENTER_X
  const dy = y - CENTER_Y
  const d = Math.hypot(dx, dy)
  const a = Math.atan2(dy, dx)
  return { next: step.next, dist: Math.max(0, ringRadiusAt(step.base, a) - d) }
}

/** 「位于溪谷」：玩家当前所在带（与 ringAt 同口径）；坏坐标为空串 */
export function bandNameText(x: number, y: number): string {
  if (!Number.isFinite(x) || !Number.isFinite(y)) return ''
  const t = ringAt(x, y)
  const label = bandMarks().find((m) => m.band === t)?.label
  return label ? `位于${label}` : ''
}

/** 「离溪谷还有 120 步」；带名取自 worldMap 的带锚点表，不另抄一份。无外一带或坏坐标为空串 */
export function bandGapText(x: number, y: number): string {
  const g = nextBandGap(x, y)
  if (!g) return ''
  const label = bandMarks().find((m) => m.band === g.next)?.label
  if (!label) return ''
  return `离${label}还有 ${Math.round(g.dist)} 步`
}
