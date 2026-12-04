import { describe, expect, it } from 'vitest'
import { GUILD_SLOGANS, guildSlogan } from '../shared/guildSlogan'
import { guildSloganOfDay } from '../shared/guildSloganDaily'

describe('guildSloganOfDay 帮会口号的日轮换', () => {
  it('第 0 日就是 guildSlogan 给的口号', () => {
    expect(guildSloganOfDay('青云阁', 0)).toBe(guildSlogan('青云阁'))
  })

  it('每过一日顺延到口号表的下一句，到头回绕', () => {
    const n = GUILD_SLOGANS.length
    const base = GUILD_SLOGANS.indexOf(guildSlogan('青云阁'))
    expect(guildSloganOfDay('青云阁', 1)).toBe(GUILD_SLOGANS[(base + 1) % n])
    expect(guildSloganOfDay('青云阁', n)).toBe(guildSlogan('青云阁'))
  })

  it('连续 N 日恰好轮过整张口号表，每句一次', () => {
    const n = GUILD_SLOGANS.length
    const seen = new Set<string>()
    for (let d = 0; d < n; d++) seen.add(guildSloganOfDay('天机楼', d))
    expect(seen.size).toBe(n)
  })

  it('负日序号向前回绕，结果仍在口号表内', () => {
    const n = GUILD_SLOGANS.length
    const base = GUILD_SLOGANS.indexOf(guildSlogan('天机楼'))
    expect(guildSloganOfDay('天机楼', -1)).toBe(GUILD_SLOGANS[(base - 1 + n) % n])
    expect(GUILD_SLOGANS).toContain(guildSloganOfDay('天机楼', -12345))
  })

  it('超大安全整数日序号也落在口号表内，不溢出', () => {
    expect(GUILD_SLOGANS).toContain(guildSloganOfDay('天机楼', Number.MAX_SAFE_INTEGER))
    expect(GUILD_SLOGANS).toContain(guildSloganOfDay('天机楼', -Number.MAX_SAFE_INTEGER))
  })

  it('非整数或非有限的日序号退回当日基础口号', () => {
    const base = guildSlogan('天机楼')
    expect(guildSloganOfDay('天机楼', 2.5)).toBe(base)
    expect(guildSloganOfDay('天机楼', Number.NaN)).toBe(base)
    expect(guildSloganOfDay('天机楼', Number.POSITIVE_INFINITY)).toBe(base)
    expect(guildSloganOfDay('天机楼', undefined as unknown as number)).toBe(base)
  })

  it('空名或非字符串名给空串', () => {
    expect(guildSloganOfDay('', 3)).toBe('')
    expect(guildSloganOfDay(undefined as unknown as string, 3)).toBe('')
  })
})
