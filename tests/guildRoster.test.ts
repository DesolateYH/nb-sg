import { describe, it, expect } from 'vitest'
import {
  sortMembers, memberRow, rosterSummary, contributionRank, type GuildMember,
} from '../shared/guildRoster'

function m(id: string, rank: string, level: number, contribution: number, online = true): GuildMember {
  return { id, name: `玩家${id}`, rank, level, contribution, online }
}

const ROBERTS: GuildMember[] = [
  m('d', 'member', 15, 50),
  m('a', 'leader', 12, 0),
  m('c', 'elder', 30, 200, false),
  m('b', 'officer', 8, 100),
]

describe('帮会成员列表（guildRoster）', () => {
  it('按职位排序：帮主在前、帮众在后；不改原数组', () => {
    const sorted = sortMembers(ROBERTS, 'rank')
    expect(sorted.map((x) => x.id)).toEqual(['a', 'b', 'c', 'd'])
    expect(ROBERTS[0].id).toBe('d')
  })

  it('按等级 / 贡献降序排序', () => {
    expect(sortMembers(ROBERTS, 'level').map((x) => x.id)).toEqual(['c', 'd', 'a', 'b'])
    expect(sortMembers(ROBERTS, 'contribution').map((x) => x.id)).toEqual(['c', 'b', 'd', 'a'])
  })

  it('同分时按 id 字典序稳定打破平局，坏成员被过滤，空输入给空数组', () => {
    const tied = [m('z', 'member', 10, 5), m('a', 'member', 10, 5)]
    expect(sortMembers(tied, 'rank').map((x) => x.id)).toEqual(['a', 'z'])
    expect(sortMembers(tied, 'contribution').map((x) => x.id)).toEqual(['a', 'z'])
    const dirty = [null, { id: 'x' }, m('ok', 'member', 1, 0)] as unknown as GuildMember[]
    expect(sortMembers(dirty, 'rank').map((x) => x.id)).toEqual(['ok', 'x'])
    expect(sortMembers(null as unknown as GuildMember[], 'rank')).toEqual([])
    expect(sortMembers([], 'rank')).toEqual([])
  })

  it('未知排序模式按职位处理，不抛错', () => {
    expect(sortMembers(ROBERTS, 'nope' as 'rank').map((x) => x.id)).toEqual(['a', 'b', 'c', 'd'])
    expect(() => sortMembers(ROBERTS, undefined as unknown as 'rank')).not.toThrow()
  })

  it('memberRow 含名字/职位名/等级/贡献/在线状态，坏字段退化不抛错', () => {
    const row = memberRow(m('a', 'leader', 12, 300, true))
    expect(row).toContain('玩家a')
    expect(row).toContain('帮主')
    expect(row).toContain('12')
    expect(row).toContain('300')
    expect(row).toContain('在线')
    expect(memberRow(m('b', 'member', 1, 0, false))).toContain('离线')
    expect(() => memberRow({} as GuildMember)).not.toThrow()
  })

  it('rosterSummary 统计人数/在线/总贡献与帮主名，空表全零', () => {
    const s = rosterSummary(ROBERTS)
    expect(s.total).toBe(4)
    expect(s.online).toBe(3)
    expect(s.contribution).toBe(350)
    expect(s.leader).toBe('玩家a')
    expect(rosterSummary([])).toEqual({ total: 0, online: 0, contribution: 0, leader: '' })
  })

  it('contributionRank 按贡献降序给 1 起的名次，坏贡献按 0 处理', () => {
    const r = contributionRank(ROBERTS)
    expect(r.map((x) => x.rank)).toEqual([1, 2, 3, 4])
    expect(r.map((x) => x.id)).toEqual(['c', 'b', 'd', 'a'])
    expect(r[0].contribution).toBe(200)
    expect(() => contributionRank([{ id: 'x' } as GuildMember])).not.toThrow()
  })
})
