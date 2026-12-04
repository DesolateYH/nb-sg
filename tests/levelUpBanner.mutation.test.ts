import { describe, expect, it } from 'vitest'
import { levelUpBannerText } from '../client/ui/levelUpBanner'

// 变异硬化：等级下界（1 本身有效、1 以下无效）、小数等级向下取整、解锁名过滤（空串与单字名）。
describe('levelUpBanner 变异硬化', () => {
  it('恰为 1 级时照常播报（下界 1 含等于）', () => {
    expect(levelUpBannerText(1, null)).toBe('升级！ Lv.1')
  })

  it('小数等级向下取整，1.5 级仍播 Lv.1', () => {
    expect(levelUpBannerText(1.5, null)).toBe('升级！ Lv.1')
  })

  it('空串与单字招式名的过滤口径：空串丢弃，单字保留', () => {
    expect(levelUpBannerText(5, ['', '剑'])).toBe('升级！ Lv.5 · 剑')
  })
})
