import { describe, expect, it } from 'vitest'
import {
  ACTIVE_IDLE_DAYS,
  ACTIVE_RECENT_DAYS,
  memberActivity,
} from '../shared/guildMemberActivity'

describe('guildMemberActivity 帮会成员活跃度', () => {
  const TODAY = 100

  it('按距上次露面的天数分四档', () => {
    expect(memberActivity(100, TODAY)!.level).toBe('online')
    expect(memberActivity(99, TODAY)!.level).toBe('recent')
    expect(memberActivity(100 - ACTIVE_RECENT_DAYS, TODAY)!.level).toBe('recent')
    expect(memberActivity(100 - ACTIVE_RECENT_DAYS - 1, TODAY)!.level).toBe('idle')
    expect(memberActivity(100 - ACTIVE_IDLE_DAYS, TODAY)!.level).toBe('idle')
    expect(memberActivity(100 - ACTIVE_IDLE_DAYS - 1, TODAY)!.level).toBe('away')
  })

  it('daysAgo 给出距今天数，上次露面在未来时按今日算', () => {
    expect(memberActivity(97, TODAY)!.daysAgo).toBe(3)
    expect(memberActivity(120, TODAY)).toEqual({
      level: 'online',
      label: '今日在线',
      daysAgo: 0,
    })
  })

  it('非法的上次露面日或今天给 null，不猜', () => {
    expect(memberActivity(Number.NaN, TODAY)).toBeNull()
    expect(memberActivity(1.5, TODAY)).toBeNull()
    expect(memberActivity(null, TODAY)).toBeNull()
    expect(memberActivity('100' as unknown as number, TODAY)).toBeNull()
    expect(memberActivity(100, Number.NaN)).toBeNull()
  })

  it('四档的文案互不相同', () => {
    const labels = [100, 98, 95, 90].map((d) => memberActivity(d, TODAY)!.label)
    expect(new Set(labels).size).toBe(4)
  })
})
