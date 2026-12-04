import { describe, expect, it } from 'vitest'
import { damageRangeLine } from '../shared/damageRangeLine'

describe('damageRangeLine 变异硬化', () => {
  it('上限恰为 1 的小基准伤害仍写出区间，不能被当成「无意义」返回空串', () => {
    expect(damageRangeLine(1)).toBe('伤害区间 1–1')
  })

  it('上限为 0 的基准伤害返回空串（空串边界是 max<=0 而非 max<0）', () => {
    expect(damageRangeLine(0.4)).toBe('')
  })
})
