import { describe, it, expect } from 'vitest'
import {
  GUILD_RANKS, GUILD_ACTIONS, rankPower, rankName, actionMinPower,
  canPerform, outranks, ranksBelow,
} from '../shared/guildRoles'

describe('帮会职位与权限（guildRoles）', () => {
  it('五个职位按权力从高到低排列，帮主最高、帮众最低', () => {
    expect(GUILD_RANKS.map((r) => r.id)).toEqual([
      'leader', 'officer', 'elder', 'chief', 'member',
    ])
    expect(GUILD_RANKS[0].name).toBe('帮主')
    expect(GUILD_RANKS[GUILD_RANKS.length - 1].name).toBe('帮众')
    for (let i = 1; i < GUILD_RANKS.length; i++) {
      expect(GUILD_RANKS[i].power).toBeLessThan(GUILD_RANKS[i - 1].power)
    }
  })

  it('rankPower / rankName 认得所有职位，未知与原型链键给安全默认值', () => {
    expect(rankPower('leader')).toBe(4)
    expect(rankPower('member')).toBe(0)
    expect(rankName('officer')).toBe('副帮主')
    expect(rankPower('nobody')).toBe(-1)
    expect(rankName('nobody')).toBe('')
    expect(rankPower('toString')).toBe(-1)
    expect(rankPower(123 as unknown as string)).toBe(-1)
  })

  it('权限门槛：帮主全可做、帮众全不可做，副帮主管得了资金但升不了帮会技能', () => {
    for (const act of GUILD_ACTIONS) {
      expect(canPerform('leader', act)).toBe(true)
      expect(canPerform('member', act)).toBe(false)
    }
    expect(canPerform('officer', 'funds')).toBe(true)
    expect(canPerform('officer', 'skill')).toBe(false)
    expect(canPerform('elder', 'task')).toBe(true)
    expect(canPerform('elder', 'funds')).toBe(false)
    expect(canPerform('chief', 'invite')).toBe(true)
    expect(canPerform('chief', 'kick')).toBe(false)
  })

  it('未知职位 / 未知权限一律拒绝，不抛错', () => {
    expect(canPerform('nobody', 'invite')).toBe(false)
    expect(canPerform('leader', 'nonsense')).toBe(false)
    expect(actionMinPower('nonsense')).toBe(Infinity)
    expect(actionMinPower('toString')).toBe(Infinity)
    expect(() => canPerform('', '')).not.toThrow()
  })

  it('outranks 只有严格更高职位才成立：同级与未知都不算', () => {
    expect(outranks('leader', 'officer')).toBe(true)
    expect(outranks('officer', 'officer')).toBe(false)
    expect(outranks('member', 'leader')).toBe(false)
    expect(outranks('leader', 'nobody')).toBe(false)
  })

  it('ranksBelow 给出可授予的更低职位，帮主可授四档、帮众无可授', () => {
    expect(ranksBelow('leader')).toEqual(['officer', 'elder', 'chief', 'member'])
    expect(ranksBelow('officer')).toEqual(['elder', 'chief', 'member'])
    expect(ranksBelow('member')).toEqual([])
    expect(ranksBelow('nobody')).toEqual([])
  })
})
