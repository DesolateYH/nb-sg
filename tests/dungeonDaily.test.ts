import { describe, it, expect } from 'vitest'
import {
  canEnterDaily, consumeDailyEntry, dailyRemaining, dailyText, DUNGEON_DAILY_LIMIT,
} from '../shared/dungeonDaily'

describe('副本每日次数', () => {
  const day = '2026-11-20'

  it('新的一天从 0 次开始，能进；坏日期键按空状态处理', () => {
    expect(canEnterDaily(null, day)).toBe(true)
    expect(canEnterDaily({ dayKey: '2026-11-19', runs: 99 }, day)).toBe(true)
    expect(dailyRemaining(null, day)).toBe(DUNGEON_DAILY_LIMIT)
  })

  it('同日累加上限后不再放行', () => {
    let s = { dayKey: day, runs: 0 }
    for (let i = 0; i < DUNGEON_DAILY_LIMIT; i++) {
      expect(canEnterDaily(s, day)).toBe(true)
      s = consumeDailyEntry(s, day)
    }
    expect(s.runs).toBe(DUNGEON_DAILY_LIMIT)
    expect(canEnterDaily(s, day)).toBe(false)
    expect(dailyRemaining(s, day)).toBe(0)
    expect(consumeDailyEntry(s, day)).toBe(s)
  })

  it('跨日重置：旧状态里有几次都不影响新的一天', () => {
    const stale = { dayKey: '2026-11-19', runs: DUNGEON_DAILY_LIMIT }
    const fresh = consumeDailyEntry(stale, day)
    expect(fresh).toEqual({ dayKey: day, runs: 1 })
    expect(canEnterDaily(fresh, day)).toBe(true)
  })

  it('坏 runs（负 / 小数 / NaN）被净化，不会无限进', () => {
    for (const runs of [-1, 1.9, NaN, Infinity]) {
      const s = consumeDailyEntry({ dayKey: day, runs }, day)
      expect(Number.isInteger(s.runs)).toBe(true)
      expect(s.runs).toBeGreaterThanOrEqual(1)
      expect(s.runs).toBeLessThanOrEqual(DUNGEON_DAILY_LIMIT)
    }
  })

  it('dailyText 报剩余次数；坏状态给空串', () => {
    expect(dailyText({ dayKey: day, runs: 1 }, day)).toMatch(/次/)
    expect(dailyText(null, day)).toMatch(/3/)
  })
})
