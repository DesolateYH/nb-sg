import { describe, it, expect } from 'vitest'
import { talentRoute, talentSpendPlan } from '../shared/companion/talentRoute'
import { mainAttrOf } from '../shared/attrs'
import { talentPointsAt } from '../shared/talent'
import { TALENT_ATTR_CAP } from '../shared/talent'

describe('talentRoute', () => {
  it('primary attr leads', () => {
    expect(talentRoute('jianshi')[0]).toBe(mainAttrOf('jianshi'))
    expect(talentRoute('yinyangshi')[0]).toBe(mainAttrOf('yinyangshi'))
    expect(talentRoute('constructor')).toEqual([])
  })
  it('spend plan respects points and per-attr cap', () => {
    const plan = talentSpendPlan('jianshi', 30)
    const sum = Object.values(plan).reduce((a, b) => a + (b ?? 0), 0)
    expect(sum).toBe(talentPointsAt(30))
    expect(plan[mainAttrOf('jianshi')]).toBeLessThanOrEqual(TALENT_ATTR_CAP)
    expect(talentSpendPlan('bad', 30)).toEqual({})
  })
})
