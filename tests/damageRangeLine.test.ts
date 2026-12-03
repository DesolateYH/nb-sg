import { describe, expect, it } from 'vitest'
import { damageRange } from '../shared/damageVariance'
import { damageRangeLine } from '../shared/damageRangeLine'

describe('damageRangeLine 伤害浮动区间说明', () => {
  it('写出最低到最高的伤害区间，区间取自 damageRange', () => {
    const r = damageRange(100)
    expect(r.min).toBeLessThanOrEqual(r.max)
    expect(damageRangeLine(100)).toBe(`伤害区间 ${r.min}–${r.max}`)
  })

  it('非法基础伤害返回空串', () => {
    expect(damageRangeLine(NaN)).toBe('')
    expect(damageRangeLine(-5)).toBe('')
  })
})
