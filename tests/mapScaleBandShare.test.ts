import { describe, expect, it } from 'vitest'
import { bandAreaFractions } from '../client/ui/mapScaleBandShare'

describe('bandAreaFractions — 四带各占全图面积的比例', () => {
  it('四带比例相加为 1', () => {
    const f = bandAreaFractions()
    const sum = f.bamboo + f.creek + f.ruins + f.scree
    expect(sum).toBeCloseTo(1, 9)
  })

  it('中心小、外圈大：竹林占得少，乱石岗占得多', () => {
    const f = bandAreaFractions()
    expect(f.bamboo).toBeGreaterThan(0)
    expect(f.bamboo).toBeLessThan(0.15)
    expect(f.scree).toBeGreaterThan(0.4)
  })

  it('采样数为非正整数时四带都为 0，不除以零', () => {
    expect(bandAreaFractions(0)).toEqual({ bamboo: 0, creek: 0, ruins: 0, scree: 0 })
    expect(bandAreaFractions(2.5)).toEqual({ bamboo: 0, creek: 0, ruins: 0, scree: 0 })
  })
})
