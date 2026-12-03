/**
 * 拜访路线（纯派生，好友列表里的「去哪家串门」）。
 *
 * 把候选好友的家园按繁荣度（prosperity）从高到低排；繁荣度相同按 id 升序，
 * 保证两端排出的顺序一致。同一 id 只留第一次出现的，id 非法的跳过，最多列 VISIT_ROUTE_MAX 户。
 * 不进协议、不进存档。⚠ 上限 5 户是 demo 自创。
 */
import { prosperity } from './expansion'
import type { HomesteadLayout } from './types'

/** 最多列出几户。⚠ demo 自创 */
export const VISIT_ROUTE_MAX = 5

export interface VisitCandidate {
  id: string
  layout: HomesteadLayout | null | undefined
}

export interface VisitStop {
  id: string
  prosperity: number
}

export function visitRoute(candidates: VisitCandidate[] | null | undefined): VisitStop[] {
  if (!Array.isArray(candidates)) return []
  const seen = new Set<string>()
  const stops: VisitStop[] = []
  for (const c of candidates) {
    if (typeof c !== 'object' || c === null) continue
    if (typeof c.id !== 'string' || c.id.length === 0) continue
    if (seen.has(c.id)) continue
    seen.add(c.id)
    stops.push({ id: c.id, prosperity: prosperity(c.layout) })
  }
  stops.sort((a, b) => b.prosperity - a.prosperity || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  return stops.slice(0, VISIT_ROUTE_MAX)
}
