/**
 * 射程分段（demo 自创阈值，纯派生）。
 *
 * 官方给的射程是具体数字（60、120、264 等），玩家对「这招够不够远」的直觉是
 * 近、中、远三档。阈值 90 与 160 是 demo 自创，只用于技能页的计数摘要，
 * 不参与任何距离判定；真正的射程判定仍看 spec.range。
 */
import { MOVES, skillsOf } from './classes'
import type { ClassId } from './types'

export type RangeBand = '近距' | '中距' | '远距'

const NEAR_MAX = 90
const MID_MAX = 160
const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

/** 射程归段。非正或非有限射程返回 null，不硬归到某一段 */
export function rangeBandOf(range: number): RangeBand | null {
  if (!Number.isFinite(range) || range <= 0) return null
  if (range <= NEAR_MAX) return '近距'
  if (range <= MID_MAX) return '中距'
  return '远距'
}

/**
 * 技能栏按射程段计数，如「近距 4 · 中距 2 · 远距 0」。
 * 只数等级 level 已学会的招式，且只数带射程字段的（range 或 maxRange）；
 * 自身范围招式没有射程，不计。未知职业返回空串。
 */
export function rangeBandCountsOf(cls: ClassId, level: number): string {
  if (!hasOwn(MOVES, cls)) return ''
  const count: Record<RangeBand, number> = { 近距: 0, 中距: 0, 远距: 0 }
  for (const m of skillsOf(cls, level)) {
    const s = m.spec as { range?: unknown; maxRange?: unknown }
    const r = typeof s.range === 'number' ? s.range : s.maxRange
    const band = typeof r === 'number' ? rangeBandOf(r) : null
    if (band) count[band] += 1
  }
  return `近距 ${count.近距} · 中距 ${count.中距} · 远距 ${count.远距}`
}
