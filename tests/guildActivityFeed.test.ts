import { describe, expect, it } from 'vitest'
import { FEED_MAX, feedLines, type GuildFeedEvent } from '../shared/guildActivityFeed'

const ev = (kind: string, actor: string, day: number): GuildFeedEvent => ({
  kind: kind as GuildFeedEvent['kind'],
  actor,
  day,
})

describe('guildActivityFeed 帮会动态', () => {
  it('每种事件给一句话，按日序号新到旧排列', () => {
    const lines = feedLines([ev('join', '甲', 1), ev('donate', '乙', 3), ev('task', '丙', 2)])
    expect(lines.map((l) => l.day)).toEqual([3, 2, 1])
    expect(lines[0].text).toBe('乙捐献了资金')
    expect(lines[2].text).toBe('甲加入了帮会')
  })

  it('未知事件种类、空名字、非法日序号一律滤掉', () => {
    const lines = feedLines([
      ev('explode', '甲', 1),
      ev('join', '', 2),
      ev('join', '乙', Number.NaN),
      ev('join', '丙', 4),
    ])
    expect(lines.map((l) => l.text)).toEqual(['丙加入了帮会'])
  })

  it('原型链上的键（如 constructor）不当作事件种类', () => {
    expect(feedLines([ev('constructor', '甲', 1)])).toEqual([])
    expect(feedLines([ev('toString', '甲', 1)])).toEqual([])
  })

  it('超过 FEED_MAX 只留最新的若干条', () => {
    const many: GuildFeedEvent[] = []
    for (let i = 0; i < FEED_MAX + 4; i++) many.push(ev('announce', `人${i}`, i))
    const lines = feedLines(many)
    expect(lines).toHaveLength(FEED_MAX)
    expect(lines[0].day).toBe(FEED_MAX + 3)
  })

  it('非数组输入给空数组', () => {
    expect(feedLines(null)).toEqual([])
    expect(feedLines('x' as unknown as GuildFeedEvent[])).toEqual([])
  })
})
