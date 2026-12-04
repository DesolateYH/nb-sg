import { describe, it, expect } from 'vitest'
import { weeklyGuestGift, GUEST_GIFT_CAP } from '../shared/homestead/guestGift'

describe('weeklyGuestGift 超大有限拜访次数应按封顶处理，而不是当非法值', () => {
  it('拜访 1e300 次得到封顶数量，与 MAX_SAFE_INTEGER 一致', () => {
    expect(weeklyGuestGift(1e300, 0).count).toBe(GUEST_GIFT_CAP)
    expect(weeklyGuestGift(1e300, 0)).toEqual(weeklyGuestGift(Number.MAX_SAFE_INTEGER, 0))
  })

  it('超过安全整数的有限大数同样封顶，不归零', () => {
    expect(weeklyGuestGift(2 ** 60, 2).count).toBe(GUEST_GIFT_CAP)
  })

  it('既有边界不变：0 次为 0，1 次为 1，2 次为 2（封顶前）', () => {
    expect(weeklyGuestGift(0, 0).count).toBe(0)
    expect(weeklyGuestGift(1, 0).count).toBe(1)
    expect(weeklyGuestGift(2, 0).count).toBe(2)
  })

  it('非有限（Infinity）仍当 0 处理，不发礼物', () => {
    expect(weeklyGuestGift(Number.POSITIVE_INFINITY, 0).count).toBe(0)
  })
})
