import { describe, it, expect } from 'vitest'
import { rosterChanges } from '../shared/guildRosterChanges'
import type { GuildMember } from '../shared/guildRoster'

const m = (id: string, rank: string, name = id): GuildMember => ({
  id, name, rank, level: 10, contribution: 0, online: true,
})

describe('rosterChanges 两侧都按成员 id 去重，同一人只出一条', () => {
  it('同一 id 在新名单里重复出现时，只报一次加入', () => {
    expect(rosterChanges([], [m('a', 'member', '甲'), m('a', 'member', '甲')])).toEqual(['甲加入了帮会'])
  })

  it('同一 id 在旧名单里重复出现时，不会误报离开', () => {
    expect(rosterChanges([m('a', 'member', '甲'), m('a', 'member', '甲')], [m('a', 'member', '甲')])).toEqual([])
  })

  it('同一 id 在两侧都重复时，职位变化只报一次', () => {
    const prev = [m('a', 'member', '甲'), m('a', 'member', '甲')]
    const next = [m('a', 'elder', '甲'), m('a', 'elder', '甲')]
    expect(rosterChanges(prev, next)).toEqual(['甲职位由帮众变为长老'])
  })
})
