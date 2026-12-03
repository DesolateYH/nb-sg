import { describe, expect, it } from 'vitest'
import { GUILD_SLOGANS, guildSlogan } from '../shared/guildSlogan'

describe('guildSlogan 帮会口号', () => {
  it('同一帮会名永远给同一句口号', () => {
    expect(guildSlogan('青云阁')).toBe(guildSlogan('青云阁'))
  })

  it('口号一定来自口号表', () => {
    for (const name of ['青云阁', '天机楼', '落霞坊', '断剑门']) {
      expect(GUILD_SLOGANS).toContain(guildSlogan(name))
    }
  })

  it('非字符串或空名给空串', () => {
    expect(guildSlogan('')).toBe('')
    expect(guildSlogan(undefined as unknown as string)).toBe('')
  })

  it('抽样的帮会名大体会分到不同口号（60 个名字至少 4 句）', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 60; i++) seen.add(guildSlogan(`帮会${i}`))
    expect(seen.size).toBeGreaterThanOrEqual(4)
  })

  it('口号表无重复，且每句非空', () => {
    expect(new Set(GUILD_SLOGANS).size).toBe(GUILD_SLOGANS.length)
    for (const s of GUILD_SLOGANS) expect(s.length).toBeGreaterThan(0)
  })
})
