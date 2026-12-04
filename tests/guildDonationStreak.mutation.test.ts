import { describe, expect, it } from 'vitest'
import { streakTitle } from '../shared/guildDonationStreak'

describe('guildDonationStreak 变异硬化', () => {
  it('连捐天数为无穷是脏输入，不给任何称号', () => {
    expect(streakTitle(Number.POSITIVE_INFINITY)).toBe('')
  })
})
