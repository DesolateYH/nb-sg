import { describe, expect, it } from 'vitest'
import { GUESTBOOK_PAGE_SIZE, guestbookPage } from '../shared/homestead/guestbookPage'
import { postNote, type GuestNote } from '../shared/homestead/guestbook'

function book(n: number): GuestNote[] {
  let b: GuestNote[] = []
  for (let i = 0; i < n; i++) b = postNote(b, { visitorId: `p${i}`, name: `访${i}`, text: `话${i}`, day: 1 })
  return b
}

describe('homesteadGuestbookPage 留言分页', () => {
  it('按每页条数切分，第一页是最新的几条，末页按余数给', () => {
    const b = book(GUESTBOOK_PAGE_SIZE * 2 + 2) // 12 条，每页 5 条 → 3 页
    const p1 = guestbookPage(b, 1)
    expect(p1.totalPages).toBe(3)
    expect(p1.items).toHaveLength(GUESTBOOK_PAGE_SIZE)
    expect(p1.items[0].visitorId).toBe('p11')
    const p3 = guestbookPage(b, 3)
    expect(p3.page).toBe(3)
    expect(p3.items.map((n) => n.visitorId)).toEqual(['p1', 'p0'])
  })

  it('页码越界时夹回有效范围', () => {
    const b = book(GUESTBOOK_PAGE_SIZE + 1) // 2 页
    expect(guestbookPage(b, 9).page).toBe(2)
    expect(guestbookPage(b, 0).page).toBe(1)
    expect(guestbookPage(b, Number.NaN).page).toBe(1)
  })

  it('空留言板仍是 1 页、0 条', () => {
    expect(guestbookPage(null, 1)).toEqual({ items: [], page: 1, totalPages: 1 })
  })
})
