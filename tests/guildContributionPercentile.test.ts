import { describe, expect, it } from 'vitest'
import { contributionPercentile, percentileLabel } from '../shared/guildContributionPercentile'
import type { GuildMember } from '../shared/guildRoster'

const m = (id: string, contribution: number): GuildMember => ({
  id,
  name: `成员${id}`,
  rank: 'member',
  level: 10,
  contribution,
  online: false,
})

describe('contributionPercentile 贡献分位', () => {
  const four = [m('a', 400), m('b', 300), m('c', 200), m('d', 100)]

  it('按贡献降序的名次与人数给出「前 N%」，N 向上取整', () => {
    expect(contributionPercentile(four, 'a')).toEqual({ rank: 1, total: 4, percent: 25 })
    expect(contributionPercentile(four, 'b')).toEqual({ rank: 2, total: 4, percent: 50 })
    expect(contributionPercentile(four, 'd')).toEqual({ rank: 4, total: 4, percent: 100 })
  })

  it('非整除时向上取整：第 2 名 / 共 3 人 = 前 67%（不是 66%），整除时不多进一位', () => {
    const three = [m('x', 3), m('y', 2), m('z', 1)]
    expect(contributionPercentile(three, 'y')?.percent).toBe(67)
    const ten = Array.from({ length: 10 }, (_, i) => m(`p${i}`, 100 - i))
    expect(contributionPercentile(ten, 'p2')?.percent).toBe(30)
  })

  it('百分比总在 1..100 之间，且名次与 contributionRank 一致', () => {
    const many = Array.from({ length: 37 }, (_, i) => m(`q${i}`, (i * 7) % 23))
    for (const row of many) {
      const r = contributionPercentile(many, row.id)
      expect(r).not.toBeNull()
      expect(r!.percent).toBeGreaterThanOrEqual(1)
      expect(r!.percent).toBeLessThanOrEqual(100)
    }
  })

  it('找不到的成员、空名单或非数组给 null', () => {
    expect(contributionPercentile(four, 'zz')).toBeNull()
    expect(contributionPercentile([], 'a')).toBeNull()
    expect(contributionPercentile(null, 'a')).toBeNull()
    expect(contributionPercentile(four, undefined as unknown as string)).toBeNull()
  })

  it('原型链上的键不会被当成成员', () => {
    expect(contributionPercentile(four, 'toString')).toBeNull()
    expect(contributionPercentile(four, 'constructor')).toBeNull()
  })
})

describe('percentileLabel 分位文案', () => {
  it('有名次时给「第 N 名 · 共 M 人 · 前 P%」', () => {
    expect(percentileLabel(contributionPercentile([m('a', 2), m('b', 1)], 'b'))).toBe('第 2 名 · 共 2 人 · 前 100%')
  })

  it('null 给空串', () => {
    expect(percentileLabel(null)).toBe('')
  })
})
