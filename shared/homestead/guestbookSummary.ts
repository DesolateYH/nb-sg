/**
 * 留言板概览（纯派生，家园页留言栏顶部一行用）。
 *
 * 基于 guestbookView 的合法条目统计总条数与不同访客数，并给最新一条的访客名。
 * 最新访客名为空时给 null，不回落到内部 id。不进协议、不进存档。
 */
import { guestbookView, type GuestNote } from './guestbook'

export interface GuestbookSummary {
  total: number
  uniqueVisitors: number
  latestName: string | null
}

export function guestbookSummary(book: GuestNote[] | null | undefined): GuestbookSummary {
  const view = guestbookView(book)
  const visitors = new Set(view.map((n) => n.visitorId))
  const latest = view[0]
  return {
    total: view.length,
    uniqueVisitors: visitors.size,
    latestName: latest && latest.name.length > 0 ? latest.name : null,
  }
}
