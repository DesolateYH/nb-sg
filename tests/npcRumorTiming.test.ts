import { describe, it, expect } from 'vitest'
import {
  TIMINGS, timingOf, isActiveAt, timingLine, timingRumors,
} from '../shared/rumor/npcRumorTiming'

describe('传闻时机', () => {
  it('每条传闻都有起始与持续', () => {
    expect(Object.keys(TIMINGS).length).toBeGreaterThan(0)
    for (const t of Object.values(TIMINGS)) {
      expect(t.start).toBeGreaterThanOrEqual(0)
      expect(t.span).toBeGreaterThan(0)
    }
  })

  it('timingOf 返回副本，未知给 null', () => {
    const id = timingRumors()[0]
    const t = timingOf(id)!
    expect(t).toEqual(TIMINGS[id])
    t.span = -1
    expect(timingOf(id)!.span).not.toBe(-1)
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(timingOf(bad)).toBeNull()
      expect(isActiveAt(bad, 0)).toBe(false)
      expect(timingLine(bad)).toBe('')
    }
  })

  it('isActiveAt 在窗口内为真', () => {
    const id = timingRumors()[0]
    const t = TIMINGS[id]
    expect(isActiveAt(id, t.start)).toBe(true)
    expect(isActiveAt(id, t.start + t.span - 1)).toBe(true)
    expect(isActiveAt(id, t.start + t.span)).toBe(false)
    for (const bad of [NaN, -1, Infinity, 1.5] as any[]) {
      expect(isActiveAt(id, bad)).toBe(false)
    }
  })

  it('timingLine 含起止时刻', () => {
    const id = timingRumors()[0]
    expect(timingLine(id)).toContain(String(TIMINGS[id].start))
  })
})
