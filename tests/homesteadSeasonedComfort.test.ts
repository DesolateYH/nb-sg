import { describe, it, expect } from 'vitest'
import { seasonedComfortDetail } from '../shared/homestead/seasonedComfort'
import { comfortDetail } from '../shared/homestead/comfort'
import type { HomesteadLayout, PlacedBuilding } from '../shared/homestead/types'

const b = (id: PlacedBuilding['id'], level = 1): PlacedBuilding => ({ id, gx: 0, gy: 0, level })
const home = (buildings: PlacedBuilding[]): HomesteadLayout => ({ buildings, expansions: 0 })

// 水景 5 + 景石 3 + 灯笼 2 = 装饰分 10，正好在「宜居」档的顶端
const edge = () => home([b('shuijing', 1), b('jingshi'), b('denglong')])

describe('家园节令加成并入舒适档位', () => {
  it('本季同行装饰把装饰分推过档位线，舒适档位随之升档', () => {
    expect(comfortDetail(edge()).tier).toBe(3)
    const d = seasonedComfortDetail(edge(), 3) // 冬·水，水景同行 +1
    expect(d.charm).toBe(11)
    expect(d.tier).toBe(4)
    expect(d.label).toBe('仙居')
    expect(d.permille).toBe(1200)
  })

  it('本季没有同行装饰时与基础舒适度完全一致', () => {
    expect(seasonedComfortDetail(edge(), 2)).toEqual(comfortDetail(edge()))
    expect(seasonedComfortDetail(edge(), 4)).toEqual(comfortDetail(edge()))
  })

  it('空布局得到最低档，不抛错', () => {
    expect(seasonedComfortDetail(null as never, 0)).toEqual({
      charm: 0, tier: 0, permille: 1000, label: '简陋',
    })
  })
})
