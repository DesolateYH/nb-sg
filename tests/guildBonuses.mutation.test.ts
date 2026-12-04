import { describe, expect, it } from 'vitest'
import { GUILD_SKILLS, guildBonusText } from '../shared/guildBonuses'

describe('guildBonuses 变异硬化', () => {
  it('没有帮会技能数据（null）时写「无加成」，不抛错，也不把缺省当成 1 级', () => {
    expect(() => guildBonusText(null)).not.toThrow()
    expect(guildBonusText(null)).toBe('帮会加成：无加成')
  })

  it('只学了 1 级的一项技能也要写进加成行，不能要求至少 2 级', () => {
    const id = GUILD_SKILLS[0].id
    expect(guildBonusText({ [id]: 1 })).not.toBe('帮会加成：无加成')
  })
})
