import { describe, it, expect } from 'vitest'
import * as et from '../shared/economyText'
import { JINCHUANGYAO_HEAL } from '../shared/constants'

describe('economyText.healCostPerHp', () => {
  it('returns wuzhu per HP healed for a consumable (price / heal amount)', () => {
    // 金创药 30 五铢 / 100 HP = 0.3
    expect(et.healCostPerHp('jinchuangyao')).toBeCloseTo(30 / JINCHUANGYAO_HEAL, 5)
  })

  it('returns 0 for non-heal items / bad ids', () => {
    expect(et.healCostPerHp('huichengfu')).toBe(0) // 回城符不是回血药
    expect(et.healCostPerHp('toString' as never)).toBe(0)
    expect(et.healCostPerHp(undefined as never)).toBe(0)
  })
})
