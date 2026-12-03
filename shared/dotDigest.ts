/**
 * 已学招式的持续伤害速览（纯派生）。
 *
 * 按异常归并：同一种持续伤害状态，取已学招式里最强的每秒速率与打满总量，
 * 并列出施加它的招式。速率与总量分别复用 shared/dotRate.ts 与 shared/dotTotal.ts
 * 的口径。异常按第一次出现的顺序排列。与 shared/statusDigest.ts 的时长速览分开展示。
 */
import { MOVES, skillsOf } from './classes'
import { dotTotalOf } from './dotTotal'
import { STATUSES, type StatusApply, type StatusId } from './status'
import type { ClassId } from './types'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)

interface Entry {
  name: string
  rate: number
  total: number
  skills: string[]
}

/** 每种持续伤害一行。未知职业返回空数组 */
export function dotDigestOf(cls: ClassId, level: number): string[] {
  if (!hasOwn(MOVES, cls)) return []
  const byStatus = new Map<StatusId, Entry>()
  for (const m of skillsOf(cls, level)) {
    const applies = (m.spec as { applies?: StatusApply[] }).applies ?? []
    for (const a of applies) {
      if (!a || !hasOwn(STATUSES, a.id)) continue
      const def = STATUSES[a.id]
      if (def.effect !== 'dot' || def.interval === undefined || def.interval <= 0) continue
      const mag = typeof a.mag === 'number' && Number.isFinite(a.mag) ? a.mag : 0
      const rate = Math.round((mag / def.interval) * 100) / 100
      const total = dotTotalOf(a)
      let e = byStatus.get(a.id)
      if (!e) {
        e = { name: def.name, rate: 0, total: 0, skills: [] }
        byStatus.set(a.id, e)
      }
      if (rate > e.rate) e.rate = rate
      if (total > e.total) e.total = total
      if (!e.skills.includes(m.name)) e.skills.push(m.name)
    }
  }
  return [...byStatus.values()].map(
    (e) => `${e.name} 每秒最高 ${e.rate} 点，打满最高 ${e.total} 点（${e.skills.join('、')}）`,
  )
}
