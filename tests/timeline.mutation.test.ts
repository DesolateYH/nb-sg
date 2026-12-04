import { describe, expect, it } from 'vitest'
import { staggerDelay, timelineAlpha, timelineSegment } from '../client/ui/timeline'

/** 变异硬化：区间边界、无淡变时的早于起点 / 等于结束、淡变封顶、非有限端点与时长、全零段、错峰封顶为 0。 */
describe('timeline 变异硬化', () => {
  it('无淡变时 elapsed 恰等于结束时刻不可见（区间右开）', () => {
    expect(timelineAlpha(1000, 0, 1000, 0)).toBe(0)
  })

  it('无淡变时 elapsed 早于开始时刻即不可见，不能因无淡变而变成满值', () => {
    expect(timelineAlpha(-5, 0, 1000, 0)).toBe(0)
    expect(timelineAlpha(50, 100, 200, 0)).toBe(0)
  })

  it('淡变时长超过半程时封顶到半程，淡入斜率不变', () => {
    // 区间 0..100，半程 50；fade 300 应被封顶为 50，故 25ms 时 alpha = 0.5
    expect(timelineAlpha(25, 0, 100, 300)).toBeCloseTo(0.5, 9)
  })

  it('无淡变时 elapsed 恰等于开始时刻即可见（区间左闭）', () => {
    expect(timelineAlpha(0, 0, 100, 0)).toBe(1)
  })

  it('任一端点或 elapsed 非有限时不可见，不能因只有一个坏值就满值', () => {
    expect(timelineAlpha(NaN, 0, 100, 10)).toBe(0)
    expect(timelineAlpha(50, NaN, 100, 10)).toBe(0)
    expect(timelineAlpha(50, 0, NaN, 10)).toBe(0)
  })

  it('非有限的淡变时长按 0 处理，不能把整个区间当成淡入淡出', () => {
    expect(timelineAlpha(25, 0, 100, Infinity)).toBe(1)
  })

  it('所有段时长为 0 时退化为第一段起点、总时长 0', () => {
    expect(timelineSegment(100, [{ ms: 0 }, { ms: 0 }])).toEqual({
      index: 0, localMs: 0, progress: 0, totalMs: 0,
    })
  })

  it('段时长为 Infinity 的段按 0 计，不能吞掉后面的段', () => {
    const r = timelineSegment(50, [{ ms: Infinity }, { ms: 100 }])
    expect(r).toEqual({ index: 1, localMs: 50, progress: 0.5, totalMs: 100 })
  })

  it('末段时长为 Infinity 时已过末段的 localMs 仍为 0', () => {
    expect(timelineSegment(1e9, [{ ms: 100 }, { ms: Infinity }]).localMs).toBe(0)
  })

  it('错峰封顶为 0 时所有序号都延迟 0', () => {
    expect(staggerDelay(2, 10, 0)).toBe(0)
  })
})
