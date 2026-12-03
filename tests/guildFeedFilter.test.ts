import { describe, expect, it } from 'vitest'
import { feedKindFilter } from '../shared/guildFeedFilter'
import type { GuildFeedEvent } from '../shared/guildActivityFeed'

const events: GuildFeedEvent[] = [
  { kind: 'join', actor: '甲', day: 1 },
  { kind: 'donate', actor: '乙', day: 2 },
  { kind: 'donate', actor: '丙', day: 3 },
  { kind: 'task', actor: '丁', day: 4 },
]

describe('guildFeedFilter 动态按种类筛选', () => {
  it('选「全部」原样保留所有事件，且顺序不变', () => {
    expect(feedKindFilter(events, 'all')).toEqual(events)
  })

  it('选某一种类只留下该种类的事件', () => {
    expect(feedKindFilter(events, 'donate').map((e) => e.actor)).toEqual(['乙', '丙'])
  })

  it('未知种类或原型链键给空数组', () => {
    expect(feedKindFilter(events, 'explode' as never)).toEqual([])
    expect(feedKindFilter(events, 'constructor' as never)).toEqual([])
  })

  it('非数组输入给空数组', () => {
    expect(feedKindFilter(null, 'all')).toEqual([])
  })
})
