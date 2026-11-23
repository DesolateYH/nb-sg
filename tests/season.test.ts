import { describe, it, expect } from 'vitest'
import { seasonAt, seasonText, seasonProgress, SEASONS, TICKS_PER_SEASON } from '../shared/world/season'
import { DAY_LENGTH_S, TICK_RATE } from '../shared/constants'

describe('season — 四季风物', () => {
  it('四季一轮，每季 8 分钟（480 秒）', () => {
    expect(SEASONS.length).toBe(4)
    expect(TICKS_PER_SEASON).toBe(DAY_LENGTH_S * TICK_RATE)
  })

  it('tick 0 春、跨一季换下一个、跨四轮回到春', () => {
    expect(seasonAt(0).id).toBe('spring')
    expect(seasonAt(TICKS_PER_SEASON).id).toBe('summer')
    expect(seasonAt(TICKS_PER_SEASON * 3).id).toBe('winter')
    expect(seasonAt(TICKS_PER_SEASON * 4).id).toBe('spring')
  })

  it('每季有风物与各带采集提示', () => {
    expect(new Set(SEASONS.map((s) => s.flavor)).size).toBe(4)
    for (const s of SEASONS) expect(s.gatherHint.length).toBeGreaterThan(0)
  })

  it('文案与进度', () => {
    expect(seasonText(10).length).toBeGreaterThan(0)
    const p = seasonProgress(10)
    expect(p.index).toBe(0)
    expect(p.text).toContain('/')
  })

  it('坏 tick 回退春季', () => {
    for (const bad of [NaN, -1, Infinity, -Infinity, 1.9]) {
      expect(seasonAt(bad).id).toBe('spring')
      expect(seasonProgress(bad).index).toBe(0)
    }
  })
})
