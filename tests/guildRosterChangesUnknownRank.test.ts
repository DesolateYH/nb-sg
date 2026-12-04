import { describe, it, expect } from 'vitest'
import { rosterChanges } from '../shared/guildRosterChanges'
import type { GuildMember } from '../shared/guildRoster'

const m = (id: string, rank: string, name = id): GuildMember => ({
  id, name, rank, level: 10, contribution: 0, online: true,
})

describe('rosterChanges 两个都是未知职位时不能输出「由未知职位变为未知职位」', () => {
  it('职位从 foo 变为 bar 时给出可读的变动描述', () => {
    const r = rosterChanges([m('a', 'foo', '甲')], [m('a', 'bar', '甲')])
    expect(r).toEqual(['甲的职位已变动'])
    expect(r.join('')).not.toContain('由未知职位变为未知职位')
  })

  it('已知职位与未知职位之间的变化仍按原文案（不改既有行为）', () => {
    expect(rosterChanges([m('a', 'member', '甲')], [m('a', 'boss', '甲')])).toEqual([
      '甲职位由帮众变为未知职位',
    ])
  })
})
