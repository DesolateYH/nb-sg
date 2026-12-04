import { describe, expect, it } from 'vitest'
import type { GuestNote } from '../shared/homestead/guestbook'
import { guestStreak, guestStreakLabel } from '../shared/homestead/guestStreak'

const note = (visitorId: string, day: number): GuestNote => ({ visitorId, name: visitorId, text: '好', day })

describe('guestStreak 访客连续留言天数', () => {
  const book: GuestNote[] = [
    note('v1', 100),
    note('v1', 99),
    note('v1', 98),
    note('v1', 96),
    note('v2', 97),
  ]

  it('从今天往回数连续有留言的天数', () => {
    expect(guestStreak(book, 'v1', 100)).toBe(3)
  })

  it('今天还没留言但昨天有，连续仍然算', () => {
    expect(guestStreak(book, 'v1', 101)).toBe(3)
  })

  it('断了一天就从断口重新算：今天、昨天都没留言则为 0', () => {
    expect(guestStreak(book, 'v1', 102)).toBe(0)
  })

  it('同一天多条只算一天；别人的留言不计入', () => {
    const dup = [note('v1', 50), note('v1', 50), note('v2', 49), note('v1', 49)]
    expect(guestStreak(dup, 'v1', 50)).toBe(2)
    // v2 只在昨天（49）留过言，今天未留仍按昨天起算为 1 天，且不计 v1 的留言
    expect(guestStreak(dup, 'v2', 50)).toBe(1)
  })

  it('访客 id 为空、留言板非数组、今天的日序号非法都给 0', () => {
    expect(guestStreak(book, '', 100)).toBe(0)
    expect(guestStreak(null, 'v1', 100)).toBe(0)
    expect(guestStreak(book, 'v1', Number.NaN)).toBe(0)
    expect(guestStreak(book, 'v1', 100.5)).toBe(0)
  })

  it('原型链上的访客 id 不会误算', () => {
    expect(guestStreak(book, 'toString', 100)).toBe(0)
  })

  it('连续天数封顶于留言板容量，不会因超大日序号死循环', () => {
    const many = Array.from({ length: 30 }, (_, i) => note('v1', 1000 - i))
    expect(guestStreak(many, 'v1', 1000)).toBeLessThanOrEqual(30)
  })
})

describe('guestStreakLabel 连续留言文案', () => {
  it('连续 2 天及以上才有文案，否则为空串', () => {
    expect(guestStreakLabel(1)).toBe('')
    expect(guestStreakLabel(0)).toBe('')
    expect(guestStreakLabel(3)).toBe('连续 3 日留言')
  })
})
