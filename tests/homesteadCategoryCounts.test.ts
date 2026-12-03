import { describe, expect, it } from 'vitest'
import { buildingDef } from '../shared/homestead/catalog'
import { categoryCounts } from '../shared/homestead/categoryCounts'
import type { HomesteadLayout } from '../shared/homestead/types'

describe('homesteadCategoryCounts 家园按类别计数', () => {
  it('按建筑定义的类别计数，类别按名字升序', () => {
    const farmCat = buildingDef('liangtian')!.category
    const houseCat = buildingDef('zhuzhai')!.category
    const l: HomesteadLayout = {
      buildings: [
        { id: 'liangtian', gx: 0, gy: 0, level: 1 },
        { id: 'liangtian', gx: 4, gy: 0, level: 1 },
        { id: 'zhuzhai', gx: 8, gy: 0, level: 1 },
      ],
      expansions: 0,
    }
    const out = categoryCounts(l)
    const expected = [
      { category: farmCat, count: 2 },
      { category: houseCat, count: 1 },
    ].sort((a, b) => (a.category < b.category ? -1 : a.category > b.category ? 1 : 0))
    expect(out).toEqual(expected)
  })

  it('未知建筑与空条目不计入', () => {
    const l = {
      buildings: [{ id: 'nope', gx: 0, gy: 0, level: 1 }, null],
      expansions: 0,
    } as unknown as HomesteadLayout
    expect(categoryCounts(l)).toEqual([])
  })

  it('空家园与 null 给空数组', () => {
    expect(categoryCounts({ buildings: [], expansions: 0 })).toEqual([])
    expect(categoryCounts(null)).toEqual([])
  })
})
