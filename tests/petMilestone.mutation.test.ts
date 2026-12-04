import { describe, expect, it } from 'vitest'
import { petMilestonesOf } from '../shared/petMilestone'
import { PET_AFFECTION_TIERS } from '../shared/petAffection'
import { PET_IDS } from '../shared/pet'

const reached = (rows: ReturnType<typeof petMilestonesOf>, key: string) =>
  rows.find((r) => r.key === key)?.reached

describe('petMilestone 变异硬化：等级门槛的闭区间、非数字等级与好感临界', () => {
  const id = PET_IDS[0]

  it('非数字等级（无穷）按 1 级计，不一下子达成低档里程碑', () => {
    expect(reached(petMilestonesOf(id, Number.POSITIVE_INFINITY, 0), 'level5')).toBe(false)
  })

  it('恰好 10 级、20 级即达成对应里程碑（门槛是闭区间）', () => {
    expect(reached(petMilestonesOf(id, 10, 0), 'level10')).toBe(true)
    expect(reached(petMilestonesOf(id, 20, 0), 'level20')).toBe(true)
  })

  it('好感恰到献身档门槛即达成「献身」里程碑', () => {
    const min = PET_AFFECTION_TIERS[3].min
    expect(reached(petMilestonesOf(id, 1, min), 'devotion')).toBe(true)
  })
})
