import { describe, it, expect } from 'vitest'
import { weeklyGuestGift, GUEST_GIFT_ITEMS, GUEST_GIFT_CAP } from '../shared/homestead/guestGift'

describe('家园访客每周纪念礼物', () => {
  it('礼物按周轮换四样采集物，同一周内固定', () => {
    expect(GUEST_GIFT_ITEMS).toEqual(['zhusun', 'lugen', 'canyu', 'chitiekuang'])
    expect(weeklyGuestGift(1, 0).item).toBe('zhusun')
    expect(weeklyGuestGift(1, 1).item).toBe('lugen')
    expect(weeklyGuestGift(1, 2).item).toBe('canyu')
    expect(weeklyGuestGift(1, 3).item).toBe('chitiekuang')
    expect(weeklyGuestGift(1, 4).item).toBe('zhusun')
    expect(weeklyGuestGift(9, 7).item).toBe('chitiekuang')
  })

  it('访客次数越多礼物越多，每 2 次 +1，封顶 GUEST_GIFT_CAP', () => {
    expect(GUEST_GIFT_CAP).toBe(3)
    expect(weeklyGuestGift(0, 0).count).toBe(0)
    expect(weeklyGuestGift(1, 0).count).toBe(1)
    expect(weeklyGuestGift(2, 0).count).toBe(2)
    expect(weeklyGuestGift(3, 0).count).toBe(2)
    expect(weeklyGuestGift(4, 0).count).toBe(3)
    expect(weeklyGuestGift(99, 0).count).toBe(3)
  })

  it('访客次数非法时没有礼物', () => {
    for (const v of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, '2' as never]) {
      expect(weeklyGuestGift(v as number, 0).count).toBe(0)
    }
  })

  it('周序号非法时按第 0 周处理，不抛错', () => {
    for (const w of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(weeklyGuestGift(2, w as number)).toEqual({ item: 'zhusun', count: 2 })
    }
  })
})
