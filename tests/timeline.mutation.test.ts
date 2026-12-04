import { describe, expect, it } from 'vitest'
import { timelineAlpha } from '../client/ui/timeline'

/** 变异硬化：无淡入淡出时区间的左闭右开边界，以及淡变时长封顶到半程。 */
describe('timelineAlpha 变异硬化', () => {
  it('无淡变时 elapsed 恰等于结束时刻即不可见（区间右开）', () => {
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
})
