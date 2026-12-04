import { describe, expect, it } from 'vitest'
import { activityBreakdown } from '../shared/guildActivityBreakdown'

describe('guildActivityBreakdown 变异硬化', () => {
  it('成员列表里的 null 条目计入未知、不抛错，其余成员照常统计', () => {
    const r = activityBreakdown([null, { lastActiveDay: 10 }] as never, 10)
    expect(r.unknown).toBe(1)
    expect(r.online + r.recent + r.idle + r.away).toBe(1)
  })
})
