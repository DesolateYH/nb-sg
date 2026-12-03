/**
 * 留言板分页（纯派生，家园留言栏翻页用）。
 *
 * 在 guestbookView（新到旧）上按 GUESTBOOK_PAGE_SIZE 切页。页码从 1 起，越界或非法页码
 * 夹回有效范围；空留言板也算 1 页（0 条）。不进协议、不进存档。
 * ⚠ 每页 5 条是 demo 自创。
 */
import { guestbookView, type GuestNote } from './guestbook'

/** 每页条数。⚠ demo 自创 */
export const GUESTBOOK_PAGE_SIZE = 5

export interface GuestbookPage {
  items: GuestNote[]
  page: number
  totalPages: number
}

export function guestbookPage(book: GuestNote[] | null | undefined, page: number): GuestbookPage {
  const view = guestbookView(book)
  const totalPages = Math.max(1, Math.ceil(view.length / GUESTBOOK_PAGE_SIZE))
  const want = Number.isSafeInteger(page) ? page : 1
  const cur = Math.min(totalPages, Math.max(1, want))
  const start = (cur - 1) * GUESTBOOK_PAGE_SIZE
  return { items: view.slice(start, start + GUESTBOOK_PAGE_SIZE), page: cur, totalPages }
}
