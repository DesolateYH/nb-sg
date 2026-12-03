/**
 * 近来访客（纯派生，家园页「最近来过的人」）。
 *
 * 从留言板（新到旧）里取不重复的访客名，同一访客只列一次，名字为空的跳过，最多列
 * RECENT_VISITORS_MAX 人。不进协议、不进存档。⚠ 上限 3 人是 demo 自创。
 */
import { guestbookView, type GuestNote } from './guestbook'

/** 最多列几人。⚠ demo 自创 */
export const RECENT_VISITORS_MAX = 3

export function recentVisitorNames(book: GuestNote[] | null | undefined): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const n of guestbookView(book)) {
    if (out.length >= RECENT_VISITORS_MAX) break
    if (seen.has(n.visitorId) || n.name.length === 0) continue
    seen.add(n.visitorId)
    out.push(n.name)
  }
  return out
}
