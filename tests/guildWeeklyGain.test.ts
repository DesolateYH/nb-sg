import { describe, expect, it } from 'vitest'
import { WEEKLY_GAIN_TOP, weeklyGainRank } from '../shared/guildWeeklyGain'
import type { GuildMember } from '../shared/guildRoster'

const m = (id: string, contribution: number, name = `成员${id}`): GuildMember => ({
  id,
  name,
  rank: 'member',
  level: 10,
  contribution,
  online: false,
})

describe('guildWeeklyGain 周贡献增量榜', () => {
  it('按两次快照的贡献差降序排，名次从 1 起', () => {
    const prev = [m('a', 100), m('b', 50), m('c', 0)]
    const curr = [m('a', 130), m('b', 90), m('c', 10)]
    const rows = weeklyGainRank(prev, curr)
    expect(rows.map((r) => [r.rank, r.id, r.gain])).toEqual([
      [1, 'b', 40],
      [2, 'a', 30],
      [3, 'c', 10],
    ])
  })

  it('新入帮的成员以 0 为基线，增量就是当前贡献', () => {
    const rows = weeklyGainRank([m('a', 100)], [m('a', 100), m('n', 25)])
    expect(rows).toEqual([{ rank: 1, id: 'n', name: '成员n', gain: 25 }])
  })

  it('没有增长（持平或减少）的成员不进榜，离开的成员也不进榜', () => {
    const prev = [m('a', 100), m('b', 80), m('gone', 500)]
    const curr = [m('a', 100), m('b', 60)]
    expect(weeklyGainRank(prev, curr)).toEqual([])
  })

  it('同增量按 id 升序，结果稳定', () => {
    const prev = [m('z', 0), m('y', 0)]
    const curr = [m('z', 7), m('y', 7)]
    expect(weeklyGainRank(prev, curr).map((r) => r.id)).toEqual(['y', 'z'])
  })

  it('最多返回 WEEKLY_GAIN_TOP 名', () => {
    const curr = Array.from({ length: WEEKLY_GAIN_TOP + 4 }, (_, i) => m(`p${i}`, i + 1))
    const rows = weeklyGainRank([], curr)
    expect(rows).toHaveLength(WEEKLY_GAIN_TOP)
    expect(rows[0].gain).toBe(WEEKLY_GAIN_TOP + 4)
  })

  it('非数组或空输入给空数组；非法成员行被跳过', () => {
    expect(weeklyGainRank(null, null)).toEqual([])
    expect(weeklyGainRank(undefined as unknown as GuildMember[], 'x' as unknown as GuildMember[])).toEqual([])
    const bad = [
      { ...m('nan', 0), contribution: Number.NaN },
      { ...m('inf', 0), contribution: Number.POSITIVE_INFINITY },
      { ...m('neg', 0), contribution: -5 },
      { ...m('noname', 0), name: undefined as unknown as string },
      m('ok', 9),
    ]
    expect(weeklyGainRank([], bad).map((r) => r.id)).toEqual(['ok'])
  })

  it('原型链上的键不会被当成成员（id 为 toString 也只按普通成员处理）', () => {
    const rows = weeklyGainRank([m('toString', 1)], [m('toString', 5)])
    expect(rows).toEqual([{ rank: 1, id: 'toString', name: '成员toString', gain: 4 }])
  })
})
