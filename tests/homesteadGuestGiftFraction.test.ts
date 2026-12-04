import { describe, it, expect } from 'vitest'
import { weeklyGuestGift } from '../shared/homestead/guestGift'

describe('weeklyGuestGift 小数拜访次数视为非法，给零（不因浮点多送礼物）', () => {
  it('2.5 次拜访不发礼物', () => {
    expect(weeklyGuestGift(2.5, 0).count).toBe(0)
  })

  it('负的小数次数同样为零', () => {
    expect(weeklyGuestGift(-1.5, 0).count).toBe(0)
  })
})
