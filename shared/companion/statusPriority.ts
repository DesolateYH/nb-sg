/**
 * 状态优先级：滤掉未知 id 与原型链键、去重，有害状态排前。
 */
import { STATUSES } from '../status'

export function statusPriority(ids: unknown): string[] {
  if (!Array.isArray(ids)) return []
  const seen = new Set<string>()
  const out: string[] = []
  for (const id of ids) {
    if (typeof id !== 'string' || seen.has(id) || !Object.prototype.hasOwnProperty.call(STATUSES, id)) continue
    seen.add(id)
    out.push(id)
  }
  out.sort((a, b) => Number((STATUSES as Record<string, { harmful: boolean }>)[b].harmful) - Number((STATUSES as Record<string, { harmful: boolean }>)[a].harmful) || a.localeCompare(b))
  return out
}

export function statusPriorityText(ids: unknown): string {
  const rows = statusPriority(ids)
  return rows.length ? `需关注 ${rows.length} 个状态` : '没有需关注的状态'
}
