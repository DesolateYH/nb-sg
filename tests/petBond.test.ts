import { describe, it, expect } from 'vitest'
import { petBondSummary } from '../shared/petBond'
import { PET_AFFECTION_MAX, PET_AFFECTION_TIERS } from '../shared/petAffection'

describe('petBondSummary 亲密度档位与距下一档的差距', () => {
  it('0 点亲密度处于最低档，距下一档差 100', () => {
    const b = petBondSummary(0)
    expect(b.index).toBe(0)
    expect(b.name).toBe(PET_AFFECTION_TIERS[0].name)
    expect(b.next).toEqual({ name: PET_AFFECTION_TIERS[1].name, left: PET_AFFECTION_TIERS[1].min })
    expect(b.text).toContain(String(PET_AFFECTION_TIERS[1].min))
  })

  it('刚好到达某档门槛时属于该档，距下一档重新计算', () => {
    const at = PET_AFFECTION_TIERS[2].min
    const b = petBondSummary(at)
    expect(b.index).toBe(2)
    expect(b.next?.left).toBe(PET_AFFECTION_TIERS[3].min - at)
  })

  it('门槛前一点仍在上一档，差值为 1', () => {
    const below = PET_AFFECTION_TIERS[2].min - 1
    const b = petBondSummary(below)
    expect(b.index).toBe(1)
    expect(b.next?.left).toBe(1)
  })

  it('满亲密度处于最高档，没有下一档', () => {
    const b = petBondSummary(PET_AFFECTION_MAX)
    expect(b.index).toBe(PET_AFFECTION_TIERS.length - 1)
    expect(b.next).toBeNull()
    expect(b.text).toContain(b.name)
  })

  it('非有限、非数字输入按 0 处理，不抛错', () => {
    expect(petBondSummary(Number.NaN)).toEqual(petBondSummary(0))
    expect(petBondSummary('500')).toEqual(petBondSummary(0))
    expect(petBondSummary(null)).toEqual(petBondSummary(0))
  })

  it('超过上限的输入按上限计算', () => {
    expect(petBondSummary(99999)).toEqual(petBondSummary(PET_AFFECTION_MAX))
  })
})
