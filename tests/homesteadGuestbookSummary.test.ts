import { describe, expect, it } from 'vitest'
import { postNote, type GuestNote } from '../shared/homestead/guestbook'
import { guestbookSummary } from '../shared/homestead/guestbookSummary'

const note = (visitorId: string, text: string, day: number, name: string): GuestNote => ({
  visitorId,
  name,
  text,
  day,
})

describe('guestbookSummary 留言板概览', () => {
  it('空留言板给全零和 null', () => {
    expect(guestbookSummary(null)).toEqual({ total: 0, uniqueVisitors: 0, latestName: null })
  })

  it('统计总条数、不同访客数，并取最新一条的访客名', () => {
    let book = postNote(null, note('p1', '甲', 1, '阿甲'))
    book = postNote(book, note('p1', '乙', 2, '阿甲'))
    book = postNote(book, note('p2', '丙', 2, '阿乙'))
    expect(guestbookSummary(book)).toEqual({ total: 3, uniqueVisitors: 2, latestName: '阿乙' })
  })

  it('最新访客名为空时 latestName 为 null，不回落到 id', () => {
    const book = postNote(null, note('p9', '你好', 3, ''))
    expect(guestbookSummary(book).latestName).toBeNull()
  })
})
