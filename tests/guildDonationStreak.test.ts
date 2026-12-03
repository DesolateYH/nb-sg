import { describe, expect, it } from 'vitest'
import { donationStreak, streakTitle } from '../shared/guildDonationStreak'

describe('guildDonationStreak 连续捐献', () => {
  const TODAY = 50

  it('从今天往回数连续捐过的天数', () => {
    expect(donationStreak([48, 49, 50], TODAY)).toBe(3)
  })

  it('今天没捐，即使昨天捐过也从 0 开始算', () => {
    expect(donationStreak([48, 49], TODAY)).toBe(0)
  })

  it('中间断一天就停在断点，之前的不算', () => {
    expect(donationStreak([45, 46, 48, 49, 50], TODAY)).toBe(3)
  })

  it('重复日序号只算一次，非整数与非有限值忽略', () => {
    expect(donationStreak([50, 50, 49, 49.5, Number.NaN, 48], TODAY)).toBe(3)
  })

  it('非数组或非法的今天给 0', () => {
    expect(donationStreak(null, TODAY)).toBe(0)
    expect(donationStreak([50], Number.NaN)).toBe(0)
    expect(donationStreak([50], 1.5)).toBe(0)
  })

  it('连捐天数到称号的分档：3 起、7 起、30 起，之间不跳档', () => {
    expect(streakTitle(0)).toBe('')
    expect(streakTitle(2)).toBe('')
    expect(streakTitle(3)).toBe('连捐三日')
    expect(streakTitle(6)).toBe('连捐三日')
    expect(streakTitle(7)).toBe('一周不辍')
    expect(streakTitle(29)).toBe('一周不辍')
    expect(streakTitle(30)).toBe('恒心之人')
  })

  it('非法的连捐天数给空称号', () => {
    expect(streakTitle(Number.NaN)).toBe('')
    expect(streakTitle(-4)).toBe('')
  })
})
