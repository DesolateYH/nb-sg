import { describe, it, expect } from 'vitest'
import { bannerY } from '../client/ui/zoneBanner'
import { SKILL_BAR_BOTTOM } from '../client/ui/hudLayout'

describe('bannerY 非有限输入', () => {
  it('非有限 viewH 返回 1', () => {
    expect(bannerY(NaN)).toBe(1)
    expect(bannerY(Infinity)).toBe(1)
  })
  it('非有限 bottomUsed 退化为默认值', () => {
    const bottomUsed = SKILL_BAR_BOTTOM + 52
    expect(bannerY(720, NaN)).toBe(720 - bottomUsed - 66)
  })
})
