import { describe, it, expect } from 'vitest'
import { guildAdvice, guildAdviceText } from '../shared/companion/guildAdvice'
import { guildBonusAttrs, guildBonusHp } from '../shared/guildBonuses'

describe('guildAdvice', () => {
  it('matches guild bonus derivation', () => {
    const levels = { atk: 2 }
    expect(guildAdvice(levels).attrs).toEqual(guildBonusAttrs(levels))
    expect(guildAdvice(levels).hp).toBe(guildBonusHp(levels))
  })
  it('bad levels give empty', () => {
    expect(guildAdvice(null).attrs).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
  })
  it('text', () => { expect(guildAdviceText(null)).toContain('帮会') })
})
