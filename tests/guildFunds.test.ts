import { describe, it, expect } from 'vitest'
import {
  DONATION_UNIT_COST, CONTRIBUTION_PER_UNIT, DONATION_MIN_UNITS, DONATION_MAX_UNITS,
  FUNDS_CAP, DAILY_DONATION_LIMIT, donationCost, donationContribution,
  normalizeDonationUnits, fundsAfterDonation, donationPreview, donationQuota,
} from '../shared/guildFunds'

describe('帮会资金捐献（guildFunds）', () => {
  it('常量是 demo 自创的正整数，且单次上限份数 × 单价远小于资金上限', () => {
    expect(DONATION_UNIT_COST).toBe(100)
    expect(CONTRIBUTION_PER_UNIT).toBe(5)
    expect(DONATION_MIN_UNITS).toBe(1)
    expect(DONATION_MAX_UNITS).toBe(20)
    expect(FUNDS_CAP).toBe(1_000_000)
    expect(DAILY_DONATION_LIMIT).toBe(3)
    expect(DONATION_MAX_UNITS * DONATION_UNIT_COST).toBeLessThan(FUNDS_CAP)
  })

  it('份数 → 花费 / 贡献按固定单价派生，非法份数给 0', () => {
    expect(donationCost(5)).toBe(500)
    expect(donationContribution(5)).toBe(25)
    expect(donationCost(0)).toBe(0)
    expect(donationCost(2.5)).toBe(0)
    expect(donationCost(NaN)).toBe(0)
    expect(donationCost(Infinity)).toBe(0)
    expect(() => donationCost(-1)).not.toThrow()
  })

  it('normalizeDonationUnits 把份数夹到 1..20，非法给 0', () => {
    expect(normalizeDonationUnits(5)).toBe(5)
    expect(normalizeDonationUnits(0)).toBe(0)
    expect(normalizeDonationUnits(21)).toBe(0)
    expect(normalizeDonationUnits(-3)).toBe(0)
    expect(normalizeDonationUnits(3.7)).toBe(0)
    expect(normalizeDonationUnits(NaN)).toBe(0)
  })

  it('fundsAfterDonation 正常相加，超过上限夹到 FUNDS_CAP', () => {
    expect(fundsAfterDonation(1000, 500)).toBe(1500)
    expect(fundsAfterDonation(900_000, 200_000)).toBe(FUNDS_CAP)
    expect(fundsAfterDonation(999_999, 100)).toBe(FUNDS_CAP)
  })

  it('坏当前资金 / 坏捐款额不改多也不抛错，逼近安全整数上界也不会溢出', () => {
    expect(fundsAfterDonation(1000, 0)).toBe(1000)
    expect(fundsAfterDonation(1000, -50)).toBe(1000)
    expect(fundsAfterDonation(1000, NaN)).toBe(1000)
    expect(fundsAfterDonation(-5, 100)).toBe(0)
    expect(fundsAfterDonation(NaN, 100)).toBe(0)
    expect(fundsAfterDonation(Number.MAX_SAFE_INTEGER, 100)).toBe(FUNDS_CAP)
    expect(() => fundsAfterDonation(NaN, NaN)).not.toThrow()
  })

  it('donationPreview 给出花费/贡献/新资金/是否封顶/一句话文案', () => {
    const p = donationPreview(5, 1000)
    expect(p.valid).toBe(true)
    expect(p.cost).toBe(500)
    expect(p.contribution).toBe(25)
    expect(p.newFunds).toBe(1500)
    expect(p.capped).toBe(false)
    expect(p.text).toContain('500')
    expect(p.text).toContain('25')
    const capped = donationPreview(20, 999_999)
    expect(capped.capped).toBe(true)
    expect(capped.newFunds).toBe(FUNDS_CAP)
  })

  it('非法份数的预览 valid=false 且文案给范围，不抛错', () => {
    for (const u of [0, 21, 2.5, NaN, Infinity]) {
      const p = donationPreview(u, 1000)
      expect(p.valid).toBe(false)
      expect(p.cost).toBe(0)
      expect(p.text).toContain('20')
    }
    expect(() => donationPreview(NaN, NaN)).not.toThrow()
  })

  it('每日捐献次数：已用次数返回剩余额度，坏次数给 0', () => {
    expect(donationQuota(0)).toBe(3)
    expect(donationQuota(2)).toBe(1)
    expect(donationQuota(3)).toBe(0)
    expect(donationQuota(99)).toBe(0)
    expect(donationQuota(-1)).toBe(0)
    expect(donationQuota(NaN)).toBe(0)
  })
})
