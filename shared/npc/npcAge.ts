/**
 * NPC 年龄辈分 —— 把身份档案里的年龄分档，给出辈分比较与排序。
 *
 * 年龄与姓名都从 NPC_PROFILES 现取；档位区间 demo 自创（官方无年龄数据）。
 * 纯数据、不进协议存档。
 */
import { NPC_PROFILES, type NpcProfile } from './npcIdentity'

export interface AgeBand {
  id: string
  label: string
  min: number
  max: number
}

/** 三档：青年 / 中年 / 老年，区间端点都闭，互不重叠 */
export const AGE_BANDS: readonly AgeBand[] = [
  { id: 'young', label: '青年', min: 0, max: 44 },
  { id: 'middle', label: '中年', min: 45, max: 59 },
  { id: 'old', label: '老年', min: 60, max: 200 },
] as const

const byId = (id: unknown): NpcProfile | null =>
  typeof id === 'string' ? NPC_PROFILES.find((p) => p.id === id) ?? null : null

/** NPC 落入的年龄档 id，未知 id 给空串 */
export function ageBandOf(id: unknown): string {
  const p = byId(id)
  if (!p) return ''
  const band = AGE_BANDS.find((b) => p.age >= b.min && p.age <= b.max)
  return band ? band.id : ''
}

/** 按年龄从大到小排的档案副本数组 */
export function eldersFirst(): NpcProfile[] {
  return NPC_PROFILES.map((p) => ({ ...p, traits: p.traits.slice() }))
    .sort((a, b) => b.age - a.age)
}

/** a 是否比 b 年长。任一未知给假 */
export function isElder(a: unknown, b: unknown): boolean {
  const pa = byId(a)
  const pb = byId(b)
  return !!pa && !!pb && pa.age > pb.age
}

/** 两人年龄差的绝对值，任一未知给 0 */
export function ageGap(a: unknown, b: unknown): number {
  const pa = byId(a)
  const pb = byId(b)
  if (!pa || !pb) return 0
  return Math.abs(pa.age - pb.age)
}

/** 一行可读：「姓名，age 岁（band）」，未知给空串 */
export function ageSummary(id: unknown): string {
  const p = byId(id)
  if (!p) return ''
  const band = AGE_BANDS.find((b) => p.age >= b.min && p.age <= b.max)
  return `${p.name}，${p.age} 岁${band ? `（${band.label}）` : ''}`
}
