import { describe, expect, it } from 'vitest'
import {
  staggerDelay, timelineAlpha, timelineSegment, timelineValue,
} from '../client/ui/timeline'

/** 动画时间轴：多段门控、错峰延迟、淡入淡出、关键帧取值；纯数据，参数 demo 自创。 */
describe('timelineSegment', () => {
  const segs = [{ ms: 100 }, { ms: 200 }, { ms: 50 }]

  it('按累计时长定位段号、段内耗时与段内进度', () => {
    expect(timelineSegment(0, segs)).toMatchObject({ index: 0, localMs: 0, progress: 0 })
    expect(timelineSegment(50, segs)).toMatchObject({ index: 0, localMs: 50, progress: 0.5 })
    expect(timelineSegment(100, segs)).toMatchObject({ index: 1, localMs: 0, progress: 0 })
    expect(timelineSegment(250, segs)).toMatchObject({ index: 1, localMs: 150, progress: 0.75 })
    expect(timelineSegment(350, segs)).toMatchObject({ index: 2, localMs: 50 })
  })

  it('超出总时长夹到最后一段末尾', () => {
    const end = timelineSegment(100000, segs)
    expect(end.index).toBe(2)
    expect(end.localMs).toBe(50)
    expect(end.progress).toBe(1)
  })

  it('坏输入退化为第一段起点，不产 NaN', () => {
    for (const t of [NaN, Infinity, -Infinity, -5]) {
      expect(timelineSegment(t, segs)).toEqual({ index: 0, localMs: 0, progress: 0, totalMs: 350 })
    }
    expect(timelineSegment(100, [])).toEqual({ index: 0, localMs: 0, progress: 0, totalMs: 0 })
    expect(timelineSegment(100, [{ ms: -1 }])).toEqual({ index: 0, localMs: 0, progress: 0, totalMs: 0 })
  })
})

describe('staggerDelay', () => {
  it('按序号线性错峰，封顶后不再增加', () => {
    expect(staggerDelay(0, 30)).toBe(0)
    expect(staggerDelay(3, 30)).toBe(90)
    expect(staggerDelay(5, 30, 100)).toBe(100)
  })

  it('坏输入退化为 0', () => {
    for (const n of [NaN, Infinity, -Infinity, -1]) expect(staggerDelay(n, 30)).toBe(0)
    expect(staggerDelay(2, NaN)).toBe(0)
    expect(staggerDelay(2, -1)).toBe(0)
  })
})

describe('timelineAlpha', () => {
  it('入场前为 0，淡入到 1，退场淡出回 0', () => {
    expect(timelineAlpha(0, 100, 500, 50)).toBe(0)
    expect(timelineAlpha(125, 100, 500, 50)).toBeCloseTo(0.5, 6)
    expect(timelineAlpha(150, 100, 500, 50)).toBe(1)
    expect(timelineAlpha(300, 100, 500, 50)).toBe(1)
    expect(timelineAlpha(475, 100, 500, 50)).toBeCloseTo(0.5, 6)
    expect(timelineAlpha(500, 100, 500, 50)).toBe(0)
  })

  it('时间坏输入退化为 0，时长坏输入不产 NaN', () => {
    expect(timelineAlpha(NaN, 100, 500, 50)).toBe(0)
    for (const d of [NaN, Infinity, -1]) {
      const a = timelineAlpha(300, 100, 500, d)
      expect(Number.isFinite(a)).toBe(true)
      expect(a).toBeGreaterThanOrEqual(0)
      expect(a).toBeLessThanOrEqual(1)
    }
  })
})

describe('timelineValue', () => {
  const stops = [
    { at: 0, value: 0 }, { at: 100, value: 10 }, { at: 200, value: 5 },
  ]

  it('在关键帧间线性插值，两端夹住', () => {
    expect(timelineValue(-50, stops)).toBe(0)
    expect(timelineValue(50, stops)).toBeCloseTo(5, 6)
    expect(timelineValue(100, stops)).toBe(10)
    expect(timelineValue(150, stops)).toBeCloseTo(7.5, 6)
    expect(timelineValue(500, stops)).toBe(5)
  })

  it('坏输入退化为 0，不产 NaN', () => {
    expect(timelineValue(NaN, stops)).toBe(0)
    expect(timelineValue(100, [])).toBe(0)
    expect(timelineValue(100, [{ at: NaN, value: 5 }])).toBe(0)
  })
})
