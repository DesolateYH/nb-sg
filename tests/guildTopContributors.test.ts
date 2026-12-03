import { describe, expect, it } from 'vitest'
import { TOP_CONTRIBUTORS, topContributors } from '../shared/guildTopContributors'
import type { GuildMember } from '../shared/guildRoster'

const m = (id: string, name: string, contribution: number): GuildMember => ({
  id,
  name,
  rank: 'member',
  level: 10,
  contribution,
  online: false,
})

describe('guildTopContributors 贡献前列', () => {
  it('按贡献从高到低取前若干名，附带名次与称号', () => {
    const out = topContributors([m('a', '甲', 50), m('b', '乙', 600), m('c', '丙', 150)])
    expect(out.map((r) => r.id)).toEqual(['b', 'c', 'a'])
    expect(out[0]).toEqual({ rank: 1, id: 'b', name: '乙', contribution: 600, title: '栋梁' })
    expect(out[1].title).toBe('干将')
    expect(out[2].title).toBe('新丁')
  })

  it('最多取 TOP_CONTRIBUTORS 名', () => {
    const many = Array.from({ length: TOP_CONTRIBUTORS + 4 }, (_, i) => m(`p${i}`, `人${i}`, i))
    const out = topContributors(many)
    expect(out).toHaveLength(TOP_CONTRIBUTORS)
    expect(out[0].rank).toBe(1)
  })

  it('非数组花名册给空数组', () => {
    expect(topContributors(null)).toEqual([])
  })
})
