import { describe, it, expect } from 'vitest'
import { rosterChanges } from '../shared/guildRosterChanges'
import type { GuildMember } from '../shared/guildRoster'

const m = (id: string, rank: string, name = id): GuildMember => ({
  id, name, rank, level: 10, contribution: 0, online: true,
})

describe('rosterChanges 从未知职位变为已知职位时仍按原文案输出', () => {
  it('foo 变为 member 时显示「由未知职位变为帮众」，不退化成「已变动」', () => {
    expect(rosterChanges([m('a', 'foo', '甲')], [m('a', 'member', '甲')])).toEqual([
      '甲职位由未知职位变为帮众',
    ])
  })
})
