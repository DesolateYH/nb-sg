import { describe, it, expect } from 'vitest'
import {
  GUILD_LEVEL_FUNDS, MEMBER_CAPACITY, guildLevel, guildLevelTitle,
  guildLevelProgress, fundsForLevel, memberCapacity,
} from '../shared/guildGrowth'

describe('帮会等级/资金成长（guildGrowth）', () => {
  it('等级门槛与容量表都随等级递增，且长度一致', () => {
    expect(GUILD_LEVEL_FUNDS.length).toBe(5)
    expect(MEMBER_CAPACITY.length).toBe(5)
    expect(GUILD_LEVEL_FUNDS[0]).toBe(0)
    for (let i = 1; i < 5; i++) {
      expect(GUILD_LEVEL_FUNDS[i]).toBeGreaterThan(GUILD_LEVEL_FUNDS[i - 1])
      expect(MEMBER_CAPACITY[i]).toBeGreaterThan(MEMBER_CAPACITY[i - 1])
    }
  })

  it('guildLevel 按累计资金落档：刚好达标即升级，坏值退化最低档，正无穷满级', () => {
    expect(guildLevel(0)).toBe(1)
    expect(guildLevel(GUILD_LEVEL_FUNDS[2])).toBe(3)
    expect(guildLevel(GUILD_LEVEL_FUNDS[2] - 1)).toBe(2)
    expect(guildLevel(GUILD_LEVEL_FUNDS[4] + 9999)).toBe(5)
    expect(guildLevel(NaN)).toBe(1)
    expect(guildLevel(-Infinity)).toBe(1)
    expect(guildLevel(-50)).toBe(1)
    expect(guildLevel(Infinity)).toBe(5)
    expect(() => guildLevel(NaN)).not.toThrow()
  })

  it('帮会称号随等级递进，坏等级退化到草创', () => {
    expect(guildLevelTitle(1)).toBe('草创')
    expect(guildLevelTitle(5)).toBe('传奇')
    expect(guildLevelTitle(NaN)).toBe('草创')
    expect(guildLevelTitle(Infinity)).toBe('传奇')
  })

  it('进度预览给出当前/所需/比例与下一级，满级返回 null', () => {
    const p = guildLevelProgress(GUILD_LEVEL_FUNDS[1] + 500)
    expect(p).not.toBeNull()
    expect(p!.level).toBe(2)
    expect(p!.nextLevel).toBe(3)
    expect(p!.cur).toBe(GUILD_LEVEL_FUNDS[1])
    expect(p!.need).toBe(GUILD_LEVEL_FUNDS[2] - GUILD_LEVEL_FUNDS[1] - 500)
    expect(p!.ratio).toBeGreaterThan(0)
    expect(p!.ratio).toBeLessThan(1)
    expect(guildLevelProgress(GUILD_LEVEL_FUNDS[4] + 1)).toBeNull()
    expect(guildLevelProgress(NaN)).toBeNull()
    expect(guildLevelProgress(-Infinity)).toBeNull()
  })

  it('进度对负资金夹到 0 而不是报负数；无穷大不算坏值', () => {
    const p = guildLevelProgress(-100)
    expect(p).not.toBeNull()
    expect(p!.cur).toBe(0)
    expect(p!.need).toBe(GUILD_LEVEL_FUNDS[1])
    expect(() => guildLevelProgress(Infinity)).not.toThrow()
  })

  it('fundsForLevel 给达到该级所需累计资金，超界夹到两端', () => {
    expect(fundsForLevel(1)).toBe(0)
    expect(fundsForLevel(3)).toBe(GUILD_LEVEL_FUNDS[2])
    expect(fundsForLevel(99)).toBe(GUILD_LEVEL_FUNDS[4])
    expect(fundsForLevel(0)).toBe(0)
    expect(fundsForLevel(NaN)).toBe(0)
    expect(fundsForLevel(Infinity)).toBe(GUILD_LEVEL_FUNDS[4])
  })

  it('memberCapacity 按等级给容量，坏等级给 0，正无穷给满级容量', () => {
    expect(memberCapacity(1)).toBe(MEMBER_CAPACITY[0])
    expect(memberCapacity(5)).toBe(MEMBER_CAPACITY[4])
    expect(memberCapacity(99)).toBe(MEMBER_CAPACITY[4])
    expect(memberCapacity(2.5)).toBe(0)
    expect(memberCapacity(0)).toBe(0)
    expect(memberCapacity(NaN)).toBe(0)
    expect(memberCapacity(Infinity)).toBe(MEMBER_CAPACITY[4])
  })
})
