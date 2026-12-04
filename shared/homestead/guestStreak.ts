/**
 * 访客连续留言天数（纯派生，留言板上「常来的老朋友」一眼可见）。
 *
 * 只看留言板的合法展示副本（guestbookView），按日序号去重成集合。
 * 从今天往回数：今天有留言就从今天算；今天没有但昨天有，仍按昨天起算（今天还没来得及留）；
 * 两天都没有则为 0。连续天数不会超过留言板容量，循环由集合大小自然封顶。
 * 访客 id 为空、留言板非数组、今天的日序号非法都给 0。不进协议、不进存档。
 * 计划调用方：留言板页头的访客读数。
 */
import { guestbookView, type GuestNote } from './guestbook'

export function guestStreak(book: GuestNote[] | null | undefined, visitorId: string, today: number): number {
  if (typeof visitorId !== 'string' || visitorId.length === 0) return 0
  if (!Number.isSafeInteger(today)) return 0
  const days = new Set<number>()
  for (const n of guestbookView(book)) {
    if (n.visitorId === visitorId) days.add(n.day)
  }
  let d: number
  if (days.has(today)) d = today
  else if (days.has(today - 1)) d = today - 1
  else return 0
  let streak = 0
  while (days.has(d)) {
    streak++
    d--
  }
  return streak
}

export function guestStreakLabel(streak: number): string {
  return streak >= 2 ? `连续 ${streak} 日留言` : ''
}
