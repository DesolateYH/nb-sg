import { describe, it, expect } from 'vitest'
import {
  unlockedRect,
  rectOf,
  rectsOverlap,
  canPlace,
  place,
  removeAt,
  buildingAt,
  occupiedCells,
} from '../shared/homestead/layout'
import { HOMESTEAD_PLOT_W, HOMESTEAD_PLOT_H } from '../shared/homestead/catalog'
import type { HomesteadLayout } from '../shared/homestead/types'

const empty = (): HomesteadLayout => ({ buildings: [], expansions: 0 })

describe('家园布局', () => {
  it('1 级只解锁中心 6×6，4 级解锁整块地；坏等级退化到 1 级', () => {
    expect(unlockedRect(1)).toEqual({ gx: 3, gy: 3, w: 6, h: 6 })
    expect(unlockedRect(4)).toEqual({ gx: 0, gy: 0, w: HOMESTEAD_PLOT_W, h: HOMESTEAD_PLOT_H })
    expect(unlockedRect(9)).toEqual(unlockedRect(4))
    expect(unlockedRect(Number.NaN)).toEqual(unlockedRect(1))
    expect(unlockedRect(-3)).toEqual(unlockedRect(1))
    expect(unlockedRect(Infinity)).toEqual(unlockedRect(1))
  })

  it('rectOf 从目录取尺寸；未知 id 返回 null', () => {
    expect(rectOf({ id: 'zhuzhai', gx: 1, gy: 2, level: 1 })).toEqual({ gx: 1, gy: 2, w: 3, h: 3 })
    expect(rectOf({ id: 'denglong', gx: 0, gy: 0, level: 1 })).toEqual({ gx: 0, gy: 0, w: 1, h: 1 })
    expect(rectOf({ id: 'nope' as never, gx: 0, gy: 0, level: 1 })).toBeNull()
    expect(rectOf(null as never)).toBeNull()
  })

  it('rectsOverlap 用半开区间：共边不算重叠，包含算重叠', () => {
    const a = { gx: 0, gy: 0, w: 2, h: 2 }
    expect(rectsOverlap(a, { gx: 2, gy: 0, w: 1, h: 1 })).toBe(false)
    expect(rectsOverlap(a, { gx: 0, gy: 2, w: 1, h: 1 })).toBe(false)
    expect(rectsOverlap(a, { gx: 1, gy: 1, w: 2, h: 2 })).toBe(true)
    expect(rectsOverlap(a, { gx: 0, gy: 0, w: 1, h: 1 })).toBe(true)
    expect(rectsOverlap(a, { gx: 5, gy: 5, w: 1, h: 1 })).toBe(false)
  })

  it('place 在 4 级地块上放下主宅，返回新布局且不改原对象', () => {
    const before = empty()
    const after = place(before, 'zhuzhai', 3, 3, 4)
    expect(after).not.toBeNull()
    expect(after!.buildings).toEqual([{ id: 'zhuzhai', gx: 3, gy: 3, level: 1 }])
    expect(before.buildings).toEqual([])
  })

  it('canPlace 拒绝：未知 id、非法坐标、超出解锁地块、与已有建筑重叠', () => {
    const base = empty()
    expect(canPlace(base, 'nope' as never, 3, 3, 4).ok).toBe(false)
    expect(canPlace(base, 'zhuzhai', -1, 3, 4).ok).toBe(false)
    expect(canPlace(base, 'zhuzhai', 1.5, 3, 4).ok).toBe(false)
    expect(canPlace(base, 'zhuzhai', Number.NaN, 3, 4).ok).toBe(false)
    expect(canPlace(base, 'zhuzhai', 0, 0, 1).ok).toBe(false)
    const withHouse = place(base, 'zhuzhai', 3, 3, 4)!
    expect(canPlace(withHouse, 'denglong', 4, 4, 4).ok).toBe(false)
    expect(canPlace(withHouse, 'denglong', 6, 6, 4).ok).toBe(true)
    expect(place(withHouse, 'zhuzhai', 4, 4, 4)).toBeNull()
  })

  it('重叠原因要说清撞上了谁 —— 只报「放不下」玩家不知道挪哪', () => {
    const withHouse = place(empty(), 'zhuzhai', 3, 3, 4)!
    expect(canPlace(withHouse, 'denglong', 4, 4, 4).reason).toContain('主宅')
  })

  it('buildingAt 查格子里是哪栋；removeAt 只移除命中的那一栋', () => {
    let l = place(empty(), 'zhuzhai', 3, 3, 4)!
    l = place(l, 'denglong', 7, 7, 4)!
    expect(buildingAt(l, 4, 4)?.id).toBe('zhuzhai')
    expect(buildingAt(l, 7, 7)?.id).toBe('denglong')
    expect(buildingAt(l, 0, 0)).toBeNull()
    const r = removeAt(l, 4, 5)
    expect(r.removed?.id).toBe('zhuzhai')
    expect(r.layout.buildings.map((b) => b.id)).toEqual(['denglong'])
    expect(l.buildings).toHaveLength(2)
    expect(removeAt(l, 0, 0).removed).toBeNull()
    expect(removeAt(l, 0, 0).layout).toBe(l)
  })

  it('occupiedCells 按占地面积求和；坏条目不抛异常也不计数', () => {
    const l = place(place(empty(), 'zhuzhai', 3, 3, 4)!, 'denglong', 7, 7, 4)!
    expect(occupiedCells(l)).toBe(3 * 3 + 1)
    expect(occupiedCells({ buildings: [null as never, { id: 'nope' as never, gx: 0, gy: 0, level: 1 }], expansions: 0 })).toBe(0)
    expect(occupiedCells(null as never)).toBe(0)
  })

  it('坏布局输入不抛异常：null / 非数组 buildings / 坏条目', () => {
    expect(canPlace(null as never, 'denglong', 3, 3, 4).ok).toBe(true)
    expect(canPlace({ buildings: 'no' } as never, 'denglong', 3, 3, 4).ok).toBe(true)
    expect(buildingAt({ buildings: [null, { gx: NaN }] } as never, 0, 0)).toBeNull()
    expect(place(null as never, 'denglong', 3, 3, 4)?.buildings).toHaveLength(1)
  })
})
