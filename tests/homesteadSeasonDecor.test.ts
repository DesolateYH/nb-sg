import { describe, it, expect } from 'vitest'
import {
  seasonLabel,
  seasonalCharmBonus,
} from '../shared/homestead/seasonDecor'
import type { HomesteadLayout, PlacedBuilding } from '../shared/homestead/types'

const b = (id: PlacedBuilding['id'], level = 1): PlacedBuilding => ({ id, gx: 0, gy: 0, level })
const home = (buildings: PlacedBuilding[]): HomesteadLayout => ({ buildings, expansions: 0 })

describe('家园节令装饰加成', () => {
  it('四季各对应一行五行：本季同行装饰多 +1 装饰分', () => {
    // 石榴树=木、灯笼=火、景石=土、水景=水
    const l = home([b('shiliu'), b('denglong'), b('jingshi'), b('shuijing')])
    expect(seasonalCharmBonus(l, 0)).toBe(1) // 春·木
    expect(seasonalCharmBonus(l, 1)).toBe(1) // 夏·火
    expect(seasonalCharmBonus(l, 2)).toBe(0) // 秋·金：无金属装饰
    expect(seasonalCharmBonus(l, 3)).toBe(1) // 冬·水
  })

  it('非装饰建筑不计入节令加成，即便五行相同', () => {
    // 仓库属金、良田属土，都不是装饰
    expect(seasonalCharmBonus(home([b('cangku')]), 2)).toBe(0)
    expect(seasonalCharmBonus(home([b('liangtian', 1)]), 0)).toBe(0)
  })

  it('季节非法时一律为 0，不给任何加成', () => {
    const l = home([b('shiliu'), b('denglong')])
    for (const s of [-1, 4, 1.5, Number.NaN, Number.POSITIVE_INFINITY, '1' as never]) {
      expect(seasonalCharmBonus(l, s as number)).toBe(0)
    }
  })

  it('布局为空或坏条目不抛错，统计为 0', () => {
    expect(seasonalCharmBonus(null as never, 0)).toBe(0)
    expect(seasonalCharmBonus(undefined as never, 0)).toBe(0)
    expect(seasonalCharmBonus(home([null as never, { id: 'nope' as never, gx: 0, gy: 0, level: 1 }]), 0)).toBe(0)
  })

  it('季节文案：0..3 对应春夏秋冬，非法返回空串', () => {
    expect([0, 1, 2, 3].map(seasonLabel)).toEqual(['春', '夏', '秋', '冬'])
    expect(seasonLabel(4)).toBe('')
    expect(seasonLabel(-1)).toBe('')
    expect(seasonLabel(Number.NaN)).toBe('')
  })
})
