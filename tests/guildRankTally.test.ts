import { describe, expect, it } from 'vitest'
import { rankTally } from '../shared/guildRankTally'
import type { GuildMember } from '../shared/guildRoster'

const m = (id: string, rank: string): GuildMember => ({
  id,
  name: id,
  rank,
  level: 10,
  contribution: 0,
  online: false,
})

describe('guildRankTally 职位人数统计', () => {
  it('按职位从高到低列出人数，职位名取自职位表', () => {
    const out = rankTally([m('a', 'member'), m('b', 'leader'), m('c', 'member'), m('d', 'elder')])
    expect(out.map((r) => r.id)).toEqual(['leader', 'elder', 'member'])
    expect(out.find((r) => r.id === 'member')).toEqual({ id: 'member', name: '帮众', count: 2 })
  })

  it('职位非法的成员不计入', () => {
    const out = rankTally([m('a', 'nope'), m('b', 'constructor'), m('c', 'leader')])
    expect(out.map((r) => r.id)).toEqual(['leader'])
  })

  it('没有成员或非数组给空数组', () => {
    expect(rankTally([])).toEqual([])
    expect(rankTally(null)).toEqual([])
  })
})
