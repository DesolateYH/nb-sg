import { describe, expect, it } from 'vitest'
import { memberCapacity } from '../shared/guildGrowth'
import { recruitBlurb } from '../shared/guildRecruit'

describe('guildRecruit 帮会招募文案', () => {
  it('有空位时写出剩余名额与当前人数/上限', () => {
    const cap = memberCapacity(1)
    expect(cap).toBeGreaterThan(1)
    expect(recruitBlurb(1, 0)).toBe(`尚有 ${cap} 个名额（0/${cap}）`)
    expect(recruitBlurb(1, cap - 1)).toBe(`尚有 1 个名额（${cap - 1}/${cap}）`)
  })

  it('人数达到或超过上限时写名额已满', () => {
    const cap = memberCapacity(1)
    expect(recruitBlurb(1, cap)).toBe(`名额已满（${cap}/${cap}）`)
    expect(recruitBlurb(1, cap + 3)).toBe(`名额已满（${cap + 3}/${cap}）`)
  })

  it('等级非法给空串，不写招募文案', () => {
    expect(recruitBlurb(0, 1)).toBe('')
    expect(recruitBlurb(Number.NaN, 1)).toBe('')
    expect(recruitBlurb(1.5, 1)).toBe('')
  })

  it('人数非法（负数、小数、非有限）给空串', () => {
    expect(recruitBlurb(1, -1)).toBe('')
    expect(recruitBlurb(1, 2.5)).toBe('')
    expect(recruitBlurb(1, Number.POSITIVE_INFINITY)).toBe('')
  })
})
