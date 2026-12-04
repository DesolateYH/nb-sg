import { describe, expect, it } from 'vitest'
import { bandAreaFractions, bandShareText } from '../client/ui/mapScaleBandShare'

// 变异硬化：默认采样格数 48、最小合法格数 1、百分比取整的精确边界（0.504 与 0.506 分别落在 50 与 51）。
describe('mapScaleBandShare 变异硬化', () => {
  it('不传格数时用默认 48×48 采样', () => {
    expect(bandAreaFractions()).toEqual(bandAreaFractions(48))
  })

  it('格数为 1 是合法采样，四带比例之和为 1（不被当成非法而全 0）', () => {
    const f = bandAreaFractions(1)
    expect(f.bamboo + f.creek + f.ruins + f.scree).toBeCloseTo(1, 12)
  })

  it('百分比按四舍五入取整，0.504 得 50%、0.506 得 51%', () => {
    expect(bandShareText({ bamboo: 0.504, creek: 0.25, ruins: 0.25, scree: 0.001 })).toContain('50% · ')
    expect(bandShareText({ bamboo: 0.506, creek: 0.25, ruins: 0.25, scree: 0.001 })).toContain('51% · ')
  })
})
