import { describe, expect, it } from 'vitest'
import {
  donationContribution, donationCost, donationPreview, fundsAfterDonation, normalizeDonationUnits,
} from '../shared/guildFunds'

describe('guildFunds 变异硬化', () => {
  it('捐 1 份（最小份数）照常计费、计贡献、通过校验', () => {
    expect(donationCost(1)).toBe(100)
    expect(donationContribution(1)).toBeGreaterThan(0)
    expect(normalizeDonationUnits(1)).toBe(1)
  })

  it('非法份数（NaN、0）不计费也不计贡献，结果为 0 而不是 1 或 NaN', () => {
    expect(donationCost(Number.NaN)).toBe(0)
    expect(donationContribution(Number.NaN)).toBe(0)
    expect(donationContribution(0)).toBe(0)
  })

  it('国库为 0 时捐献仍然入库，余额为捐献额', () => {
    expect(fundsAfterDonation(0, 100)).toBe(100)
  })

  it('捐献 1 点（最小正额）也会入库', () => {
    expect(fundsAfterDonation(100, 1)).toBe(101)
  })

  it('无效份数的预览不标记为封顶', () => {
    expect(donationPreview(0, 0).capped).toBe(false)
  })
})
