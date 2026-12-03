import { describe, expect, it } from 'vitest'
import { activityBreakdown } from '../shared/guildActivityBreakdown'

const TODAY = 100
const at = (lastActiveDay: number | null) => ({ lastActiveDay })

describe('guildActivityBreakdown 成员活跃分布', () => {
  it('按四档分别计数，上次露面未知的单独计入 unknown', () => {
    const out = activityBreakdown(
      [at(100), at(98), at(95), at(90), at(90), at(Number.NaN), at(null)],
      TODAY,
    )
    expect(out).toEqual({ online: 1, recent: 1, idle: 1, away: 2, unknown: 2 })
  })

  it('没有成员时各档都是 0', () => {
    expect(activityBreakdown([], TODAY)).toEqual({ online: 0, recent: 0, idle: 0, away: 0, unknown: 0 })
    expect(activityBreakdown(null, TODAY)).toEqual({ online: 0, recent: 0, idle: 0, away: 0, unknown: 0 })
  })
})
