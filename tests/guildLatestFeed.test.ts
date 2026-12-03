import { describe, expect, it } from 'vitest'
import type { GuildFeedEvent } from '../shared/guildActivityFeed'
import { latestFeedLine } from '../shared/guildLatestFeed'

describe('guildLatestFeed 最近一条动态', () => {
  it('取日序号最新的一条，写成一句话', () => {
    const events: GuildFeedEvent[] = [
      { kind: 'join', actor: '甲', day: 1 },
      { kind: 'donate', actor: '乙', day: 5 },
      { kind: 'task', actor: '丙', day: 3 },
    ]
    expect(latestFeedLine(events)).toBe('乙捐献了资金')
  })

  it('没有可显示的动态时给空串', () => {
    expect(latestFeedLine([])).toBe('')
    expect(latestFeedLine(null)).toBe('')
    expect(latestFeedLine([{ kind: 'join', actor: '', day: 1 }])).toBe('')
  })
})
