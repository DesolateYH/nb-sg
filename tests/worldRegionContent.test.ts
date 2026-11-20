import { describe, it, expect } from 'vitest'
import { regionContent } from '../shared/world/census'
import { mapCensus } from '../shared/world/census'

describe('regionContent 单带明细', () => {
  const c = mapCensus()

  it('四带都查得到，明细与 mapCensus 的同带行一致', () => {
    for (const band of ['bamboo', 'creek', 'ruins', 'scree'] as const) {
      const rc = regionContent(band)
      const row = c.bands.find((b) => b.band === band)!
      expect(rc).toMatchObject(row)
    }
  })

  it('band 字段与入参一致', () => {
    expect(regionContent('bamboo')?.band).toBe('bamboo')
  })

  it('未知带 / 原型键 / 非字符串返回 null', () => {
    expect(regionContent('nope')).toBeNull()
    expect(regionContent('toString')).toBeNull()
    expect(regionContent('')).toBeNull()
    expect(regionContent(3 as never)).toBeNull()
  })
})
