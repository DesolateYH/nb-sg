import { describe, expect, it } from 'vitest'
import { comboHitLine } from '../shared/comboHitLine'

describe('连击命中说明变异硬化：基础伤害为零', () => {
  it('基础伤害为 0 时不写说明，返回空串', () => {
    expect(comboHitLine(1, 0)).toBe('')
  })
})
