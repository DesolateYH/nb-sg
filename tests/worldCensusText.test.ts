import { describe, it, expect } from 'vitest'
import { censusText } from '../shared/world/census'
import { censusTotals } from '../shared/world/census'
import { placeNameOf } from '../shared/world/lore'

describe('censusText 图志可读摘要', () => {
  const text = censusText()

  it('含总数与图志自检结论', () => {
    expect(text).toContain('39')
    expect(text).toContain('44')
    expect(text).toContain('九座') // waystations 用中文数词
    expect(censusTotals().ok).toBe(true)
  })

  it('四带地名都出现在摘要里', () => {
    for (const band of ['bamboo', 'creek', 'ruins', 'scree'] as const) {
      expect(text).toContain(placeNameOf(band))
    }
  })

  it('非空字符串且确定性', () => {
    expect(typeof text).toBe('string')
    expect(text.length).toBeGreaterThan(0)
    expect(censusText()).toBe(text)
  })
})
