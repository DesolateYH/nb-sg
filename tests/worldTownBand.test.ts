import { describe, it, expect } from 'vitest'
import { townsInBand } from '../shared/world/towns'
import { TOWNS } from '../shared/world/towns'
import { REGIONS } from '../shared/world/regions'

describe('townsInBand 按带列城镇', () => {
  it('四带合计九座，与 TOWNS 一一对应', () => {
    const all = REGIONS.flatMap((r) => townsInBand(r.id))
    expect(all).toHaveLength(TOWNS.length)
    expect(new Set(all.map((t) => t.id)).size).toBe(TOWNS.length)
  })

  it('竹林有 1 座（中心村），溪谷 4 座，古迹 4 座，乱石岗 0 座', () => {
    expect(townsInBand('bamboo')).toHaveLength(1)
    expect(townsInBand('bamboo')[0].id).toBe('cun')
    expect(townsInBand('creek')).toHaveLength(4)
    expect(townsInBand('ruins')).toHaveLength(4)
    expect(townsInBand('scree')).toHaveLength(0)
  })

  it('每座返回城镇的 band 字段与筛选带一致', () => {
    for (const r of REGIONS) {
      for (const t of townsInBand(r.id)) {
        expect(t.band).toBe(r.id)
      }
    }
  })

  it('未知带 / 原型键 / 非字符串返回空数组', () => {
    expect(townsInBand('nope' as never)).toEqual([])
    expect(townsInBand('toString' as never)).toEqual([])
    expect(townsInBand(3 as never)).toEqual([])
  })
})
