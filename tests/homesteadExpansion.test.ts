import { describe, it, expect } from 'vitest'
import {
  prosperity,
  homesteadLevel,
  prosperityForLevel,
  expansionCost,
  canExpand,
  expand,
} from '../shared/homestead/expansion'
import { HOMESTEAD_MAX_LEVEL } from '../shared/homestead/catalog'
import { unlockedRect, canPlace } from '../shared/homestead/layout'
import type { HomesteadLayout, PlacedBuilding } from '../shared/homestead/types'

const b = (id: PlacedBuilding['id'], level = 1): PlacedBuilding => ({ id, gx: 0, gy: 0, level })
const layout = (buildings: PlacedBuilding[], expansions = 0): HomesteadLayout => ({ buildings, expansions })

describe('家园等级与扩张', () => {
  it('繁荣度累加建筑等级，坏条目不计数', () => {
    expect(prosperity(layout([b('zhuzhai', 2), b('liangtian', 3), b('denglong', 1)]))).toBe(6)
    expect(prosperity(layout([]))).toBe(0)
    expect(prosperity(layout([null as never, { id: 'nope' as never, gx: 0, gy: 0, level: 99 }]))).toBe(0)
    expect(prosperity(null as never)).toBe(0)
  })

  it('家园等级从繁荣度与扩建派生，上限封顶', () => {
    expect(homesteadLevel(layout([]))).toBe(1)
    expect(homesteadLevel(layout(Array.from({ length: 5 }, () => b('denglong'))))).toBe(1)
    expect(homesteadLevel(layout(Array.from({ length: 6 }, () => b('denglong'))))).toBe(2)
    expect(homesteadLevel(layout([b('zhuzhai', 3), b('liangtian', 3)], 2))).toBe(4)
    expect(homesteadLevel(layout([], 99))).toBe(HOMESTEAD_MAX_LEVEL)
    expect(homesteadLevel(null as never)).toBe(1)
  })

  it('prosperityForLevel 是等级的逆函数（不含扩建）', () => {
    for (let lv = 1; lv <= HOMESTEAD_MAX_LEVEL; lv++) {
      expect(prosperityForLevel(lv)).toBe((lv - 1) * 6)
    }
    expect(prosperityForLevel(Number.NaN)).toBe(0)
  })

  it('扩张花费递增且为整数；坏等级不报价', () => {
    expect(expansionCost(1)).toBe(480)
    expect(expansionCost(2)).toBe(660)
    expect(expansionCost(2)).toBeGreaterThan(expansionCost(1))
    expect(expansionCost(Number.NaN)).toBe(0)
    expect(expansionCost(-1)).toBe(0)
  })

  it('canExpand 拒绝满级、钱不够、负数与小数钱', () => {
    expect(canExpand(layout([]), 480).ok).toBe(true)
    expect(canExpand(layout([], HOMESTEAD_MAX_LEVEL), 99999).ok).toBe(false)
    expect(canExpand(layout([]), 479).ok).toBe(false)
    expect(canExpand(layout([]), -100).ok).toBe(false)
    expect(canExpand(layout([]), 1.5).ok).toBe(false)
    expect(canExpand(layout([]), Number.NaN).ok).toBe(false)
    // 空布局按 1 级空宅处理，与 place/confirm 的坏布局退化口径一致
    expect(canExpand(null as never, 99999).ok).toBe(true)
  })

  it('expand 只加一次扩建，保留建筑与钱之外的全部字段，且不改入参', () => {
    const base = layout([b('zhuzhai')], 0)
    const r = expand(base, 480)
    expect(r).not.toBeNull()
    expect(r!.layout.expansions).toBe(1)
    expect(r!.layout.buildings).toEqual([b('zhuzhai')])
    expect(r!.cost).toBe(480)
    expect(base.expansions).toBe(0)
    expect(expand(base, 100)).toBeNull()
  })

  it('扩建真的解锁新地块：0,0 在 1 级放不下，扩到 4 级后放得下', () => {
    const l0 = layout([])
    expect(canPlace(l0, 'zhuzhai', 0, 0, homesteadLevel(l0)).ok).toBe(false)
    const l1 = expand(l0, 480)!
    const l2 = expand(l1.layout, 660)!
    const l3 = expand(l2.layout, 840)!
    expect(homesteadLevel(l3.layout)).toBe(4)
    expect(unlockedRect(homesteadLevel(l3.layout))).toEqual({ gx: 0, gy: 0, w: 12, h: 12 })
    expect(canPlace(l3.layout, 'zhuzhai', 0, 0, homesteadLevel(l3.layout)).ok).toBe(true)
  })
})
