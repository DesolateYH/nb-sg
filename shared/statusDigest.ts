/**
 * 已学招式的异常速览（纯派生）。
 *
 * 技能页想回答「我现在能挂哪些异常、各挂多久、靠哪几招」。这里只看等级
 * level 已学会的招式，按异常归并：每种异常一行，写出施加它的最长时长与
 * 对应招式名。异常按第一次出现的顺序排列，结果稳定。
 */
import { MOVES, skillsOf } from './classes'
import { STATUSES, type StatusId } from './status'
import type { ClassId } from './types'

const hasOwn = (o: object, k: string): boolean => Object.prototype.hasOwnProperty.call(o, k)
const fmt = (v: number): string => String(Number(v.toFixed(1)))

interface Entry {
  name: string
  maxDuration: number
  skills: string[]
}

/** 每种异常一行：「名字 最长 X 秒（招式、招式）」。未知职业返回空数组 */
export function statusDigestOf(cls: ClassId, level: number): string[] {
  if (!hasOwn(MOVES, cls)) return []
  const byStatus = new Map<string, Entry>()
  for (const m of skillsOf(cls, level)) {
    const applies = (m.spec as { applies?: { id: StatusId; duration: number }[] }).applies ?? []
    for (const a of applies) {
      if (!a || !hasOwn(STATUSES, a.id) || !Number.isFinite(a.duration)) continue
      let e = byStatus.get(a.id)
      if (!e) {
        e = { name: STATUSES[a.id].name, maxDuration: a.duration, skills: [] }
        byStatus.set(a.id, e)
      }
      if (a.duration > e.maxDuration) e.maxDuration = a.duration
      if (!e.skills.includes(m.name)) e.skills.push(m.name)
    }
  }
  return [...byStatus.values()].map(
    (e) => `${e.name} 最长 ${fmt(e.maxDuration)} 秒（${e.skills.join('、')}）`,
  )
}
