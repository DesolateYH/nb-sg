/**
 * 花名册搜索（纯派生，花名册顶部的搜索框）。
 *
 * 查询先经 sanitizeChat 净化，空串则不搜；按名字子串匹配（大小写不敏感），
 * 保持花名册原有顺序，最多返回 SEARCH_MAX 条。非数组花名册与坏条目跳过。
 * 不进协议、不进存档。⚠ 返回上限 10 条是 demo 自创。
 */
import { sanitizeChat } from './protocol'

/** 最多返回几条。⚠ demo 自创 */
export const SEARCH_MAX = 10

export interface SearchableMember {
  id: string
  name: string
}

export function searchMembers(
  members: SearchableMember[] | null | undefined,
  query: string,
): SearchableMember[] {
  if (!Array.isArray(members) || typeof query !== 'string') return []
  const q = sanitizeChat(query).toLowerCase()
  if (q.length === 0) return []
  const out: SearchableMember[] = []
  for (const m of members) {
    if (typeof m !== 'object' || m === null) continue
    if (typeof m.name !== 'string' || typeof m.id !== 'string') continue
    if (m.name.toLowerCase().includes(q)) out.push(m)
    if (out.length >= SEARCH_MAX) break
  }
  return out
}
