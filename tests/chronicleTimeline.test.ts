import { describe, it, expect } from 'vitest'
import { timelineAt, timelineText, TIMELINE, TICKS_PER_ENTRY } from '../shared/world/chronicleTimeline'

describe('chronicleTimeline — 按 tick 推进的编年段落', () => {
  it('十二条编年，周期恒定', () => {
    expect(TIMELINE.length).toBe(12)
    expect(TICKS_PER_ENTRY).toBeGreaterThan(0)
    expect(new Set(TIMELINE.map((e) => e.text)).size).toBe(12)
  })

  it('tick 0 是第一条，跨一条换下一条，跨一轮回到头', () => {
    expect(timelineAt(0).year).toBe(TIMELINE[0].year)
    expect(timelineAt(TICKS_PER_ENTRY).year).toBe(TIMELINE[1].year)
    expect(timelineAt(TICKS_PER_ENTRY * 12).year).toBe(TIMELINE[0].year)
  })

  it('文案非空且随时段变化', () => {
    expect(timelineText(0).length).toBeGreaterThan(0)
    expect(timelineText(0)).not.toBe(timelineText(TICKS_PER_ENTRY))
  })

  it('坏 tick 回退第一条', () => {
    for (const bad of [NaN, -1, Infinity, -Infinity, 1.9]) {
      expect(timelineAt(bad).year).toBe(TIMELINE[0].year)
    }
  })
})
