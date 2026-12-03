import { describe, it, expect } from 'vitest'
import {
  firstFreeCell, homesteadCatalogRows, homesteadPlacedRows, homesteadStatus,
} from '../client/ui/homesteadPanel'
import { planPlace } from '../shared/homestead/action'
import { BUILDING_DEFS } from '../shared/homestead/catalog'

const EMPTY = { buildings: [], expansions: 0 }
const FULL = { buildings: [], expansions: 8 }

describe('家园页纯数据', () => {
  it('空地状态：1 级、6×6、占地 0', () => {
    const s = homesteadStatus(EMPTY)
    expect(s.level).toBe(1)
    expect(s.prosperity).toBe(0)
    expect(s.used).toBe(0)
    expect(s.area).toBe(36)
    expect(homesteadStatus(null).level).toBe(1)
  })

  it('目录行覆盖全部建筑，钱/空间各自置灰', () => {
    const rows = homesteadCatalogRows(EMPTY, 0)
    expect(rows).toHaveLength(BUILDING_DEFS.length)
    expect(rows.every((r) => !r.affordable)).toBe(true)
    const rich = homesteadCatalogRows(FULL, 99999)
    expect(rich.every((r) => r.affordable)).toBe(true)
    expect(rich.every((r) => r.room)).toBe(true)
  })

  it('firstFreeCell 给的位置真的能摆下', () => {
    for (const id of ['zhuzhai', 'cangku', 'shiliu'] as const) {
      const cell = firstFreeCell(FULL, id)
      expect(cell).not.toBeNull()
      const r = planPlace(FULL, 99999, id, cell!.gx, cell!.gy)
      expect(r.ok).toBe(true)
    }
    expect(firstFreeCell(FULL, 'toString')).toBeNull()
  })

  it('已建行带等级、上限与升级价', () => {
    const laid = planPlace(FULL, 99999, 'zhuzhai', 4, 4).layout
    const rows = homesteadPlacedRows(laid)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({
      name: '主宅', gx: 4, gy: 4, level: 1, maxLevel: 3, canUpgrade: true,
    })
    expect(rows[0].upgradeCost).toBeGreaterThan(0)
    expect(homesteadPlacedRows(null)).toEqual([])
  })

  it('脏布局不会让页面抛错', () => {
    const bad = { buildings: [null, { id: 'toString', gx: 0, gy: 0, level: 1 }], expansions: NaN } as never
    expect(homesteadPlacedRows(bad)).toEqual([])
    expect(homesteadStatus(bad).level).toBe(1)
    expect(homesteadCatalogRows(bad, NaN).length).toBe(BUILDING_DEFS.length)
  })
})
