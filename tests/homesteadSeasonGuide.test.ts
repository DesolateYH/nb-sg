import { describe, it, expect } from 'vitest'
import { seasonGuideLine } from '../shared/homestead/seasonGuide'
import type { HomesteadLayout, PlacedBuilding } from '../shared/homestead/types'

const b = (id: PlacedBuilding['id'], level = 1): PlacedBuilding => ({ id, gx: 0, gy: 0, level })
const home = (buildings: PlacedBuilding[]): HomesteadLayout => ({ buildings, expansions: 0 })

describe('家园节令面板文案', () => {
  it('本季有同行装饰时显示加成数', () => {
    expect(seasonGuideLine(home([b('shiliu')]), 0)).toBe('春季 · 同行装饰 +1 装饰分')
    expect(seasonGuideLine(home([b('shiliu'), b('shiliu')]), 0)).toBe('春季 · 同行装饰 +2 装饰分')
  })

  it('本季没有同行装饰时，指出该摆哪一行才能得加成', () => {
    expect(seasonGuideLine(home([b('shiliu')]), 2)).toBe('秋季 · 摆一件金行装饰可得节令加成')
    expect(seasonGuideLine(null, 1)).toBe('夏季 · 摆一件火行装饰可得节令加成')
  })

  it('非装饰建筑不算同行装饰，仍提示去摆', () => {
    expect(seasonGuideLine(home([b('cangku')]), 2)).toBe('秋季 · 摆一件金行装饰可得节令加成')
  })

  it('季节非法时显示节令未知', () => {
    expect(seasonGuideLine(home([b('shiliu')]), 4)).toBe('节令未知')
    expect(seasonGuideLine(home([]), Number.NaN)).toBe('节令未知')
  })
})
