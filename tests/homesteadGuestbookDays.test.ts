import { describe, expect, it } from 'vitest'
import type { GuestNote } from '../shared/homestead/guestbook'
import { guestbookDayGroups } from '../shared/homestead/guestbookDays'

const note = (visitorId: string, day: number, text = '好'): GuestNote => ({ visitorId, name: visitorId, text, day })

describe('guestbookDayGroups 留言板按日分组', () => {
  it('按日序号降序分组，每组带日龄文案，组内保持原序', () => {
    const book = [note('v1', 98), note('v2', 100), note('v3', 100), note('v4', 99)]
    const groups = guestbookDayGroups(book, 100)
    expect(groups.map((g) => [g.day, g.age, g.notes.map((n) => n.visitorId)])).toEqual([
      [100, '今日', ['v2', 'v3']],
      [99, '昨日', ['v4']],
      [98, '2 日前', ['v1']],
    ])
  })

  it('返回的是新对象，不改动入参留言', () => {
    const book = [note('v1', 100)]
    const groups = guestbookDayGroups(book, 100)
    expect(groups[0].notes[0]).not.toBe(book[0])
    expect(groups[0].notes[0]).toEqual(book[0])
  })

  it('非法留言（正文为空等）不进分组', () => {
    const groups = guestbookDayGroups([note('v1', 100, ''), note('v2', 100)], 100)
    expect(groups).toHaveLength(1)
    expect(groups[0].notes.map((n) => n.visitorId)).toEqual(['v2'])
  })

  it('留言板非数组或空时给空数组；今天的日序号非法时日龄全为空串', () => {
    expect(guestbookDayGroups(null, 100)).toEqual([])
    expect(guestbookDayGroups([], 100)).toEqual([])
    const groups = guestbookDayGroups([note('v1', 100)], Number.NaN)
    expect(groups[0].age).toBe('')
  })
})
