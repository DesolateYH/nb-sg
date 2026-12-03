import { describe, expect, it } from 'vitest'
import { guildAgeText } from '../shared/guildAgeText'

describe('guildAgeText 开帮天数', () => {
  it('开帮当天是第 1 天，之后逐日加一', () => {
    expect(guildAgeText(10, 10)).toBe('开帮第 1 天')
    expect(guildAgeText(10, 12)).toBe('开帮第 3 天')
  })

  it('开帮日在今天之后或日序号非法，给空串', () => {
    expect(guildAgeText(11, 10)).toBe('')
    expect(guildAgeText(Number.NaN, 10)).toBe('')
    expect(guildAgeText(10, 1.5)).toBe('')
  })
})
