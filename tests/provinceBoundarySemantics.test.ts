import { describe, it, expect } from 'vitest'
import {
  BOUNDARY_PROBES, semanticsOfLookup, boundaryLookupSemantics,
} from '../shared/world/provinceBoundarySemantics'
import { provinceAt as boundsProvinceAt } from '../shared/world/worldBounds'
import { provinceAt as dataProvinceAt } from '../shared/world/provinces'
import { provinceAt as segmentProvinceAt } from '../shared/world/borderSegments'

describe('P04-R1 两套边界归属口径的核心声明', () => {
  it('四条外缘探针：东 (28800,4800) / 北 (14400,0) / 西 (0,4800) / 南 (14400,28800)', () => {
    expect(BOUNDARY_PROBES.map((p) => [p.x, p.y])).toEqual([
      [28800, 4800], [14400, 0], [0, 4800], [14400, 28800],
    ])
  })

  it('semanticsOfLookup 按上界实测把三份 provinceAt 分成两套口径', () => {
    expect(semanticsOfLookup(boundsProvinceAt)).toBe('inclusive')
    expect(semanticsOfLookup(dataProvinceAt)).toBe('half-open')
    expect(semanticsOfLookup(segmentProvinceAt)).toBe('half-open')
  })

  it('边界归属清单逐项声明三份 provinceAt 的口径', () => {
    expect(boundaryLookupSemantics()).toEqual([
      { lookup: 'worldBounds.provinceAt', semantics: 'inclusive' },
      { lookup: 'provinces.provinceAt', semantics: 'half-open' },
      { lookup: 'borderSegments.provinceAt', semantics: 'half-open' },
    ])
  })
})
