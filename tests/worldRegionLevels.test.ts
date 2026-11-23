import { describe, it, expect } from 'vitest'
import { regionLevelRange, REGIONS } from '../shared/world/regions'

describe('regionLevelRange 分区推荐等级带', () => {
  it('四带都有等级区间，且随由内到外单调递增', () => {
    const ranges = REGIONS.map((r) => regionLevelRange(r.id)!)
    for (const rg of ranges) {
      expect(rg.min).toBeGreaterThanOrEqual(1)
      expect(rg.max).toBeGreaterThanOrEqual(rg.min)
      expect(rg.text.length).toBeGreaterThan(0)
    }
    for (let i = 1; i < ranges.length; i++) {
      expect(ranges[i].min).toBeGreaterThan(ranges[i - 1].min)
      expect(ranges[i].max).toBeGreaterThan(ranges[i - 1].max)
    }
  })

  it('未知 id / 原型键 / 非字符串返回 null', () => {
    expect(regionLevelRange('nope')).toBeNull()
    expect(regionLevelRange('toString')).toBeNull()
    expect(regionLevelRange('')).toBeNull()
    expect(regionLevelRange(3 as unknown as string)).toBeNull()
  })

  it('示例值被钉住（demo 自创的平衡值）', () => {
    expect(regionLevelRange('bamboo')).toMatchObject({ min: 1, max: 5 })
    expect(regionLevelRange('creek')).toMatchObject({ min: 5, max: 10 })
    expect(regionLevelRange('ruins')).toMatchObject({ min: 10, max: 18 })
    expect(regionLevelRange('scree')).toMatchObject({ min: 18, max: 30 })
  })
})
