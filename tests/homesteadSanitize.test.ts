import { describe, it, expect } from 'vitest'
import { sanitizeHomestead } from '../shared/domain/player/homesteadSanitize'
import { homesteadLevel } from '../shared/homestead/expansion'
import { rectOf, rectsOverlap, unlockedRect } from '../shared/homestead/layout'

describe('家园布局净化（存档 / 快照同一口径）', () => {
  it('坏输入退化成空地，不抛错', () => {
    for (const bad of [null, undefined, 42, 'x', [], true, NaN]) {
      expect(sanitizeHomestead(bad)).toEqual({ buildings: [], expansions: 0 })
    }
    expect(sanitizeHomestead({})).toEqual({ buildings: [], expansions: 0 })
    expect(sanitizeHomestead({ buildings: 'nope', expansions: 'x' }))
      .toEqual({ buildings: [], expansions: 0 })
  })

  it('合法布局原样保留，且是副本', () => {
    const src = {
      buildings: [
        { id: 'zhuzhai', gx: 4, gy: 4, level: 2 },
        { id: 'cangku', gx: 7, gy: 4, level: 1 },
      ],
      expansions: 1,
    }
    const out = sanitizeHomestead(src)
    expect(out.buildings).toHaveLength(2)
    expect(out.buildings[0]).toEqual({ id: 'zhuzhai', gx: 4, gy: 4, level: 2 })
    expect(out.expansions).toBe(1)
    // 副本：改净化结果不能倒灌回入参
    out.buildings[0].level = 3
    expect(src.buildings[0].level).toBe(2)
    expect(sanitizeHomestead(src).buildings[0].level).toBe(2)
  })

  it('脏条目逐条丢掉：原型键 id、非整数坐标、坏等级', () => {
    const out = sanitizeHomestead({
      buildings: [
        { id: 'toString', gx: 4, gy: 4, level: 1 },
        { id: 'constructor', gx: 4, gy: 4, level: 1 },
        { id: 'zhuzhai', gx: 4.5, gy: 4, level: 1 },
        { id: 'zhuzhai', gx: 4, gy: 'a', level: 1 },
        { id: 'zhuzhai', gx: -1, gy: 4, level: 1 },
        { id: 'zhuzhai', gx: 4, gy: 4, level: NaN },
        null,
        'junk',
      ],
      expansions: 8,
    })
    // 只有最后一条合法（等级 NaN 退化成 1 级），前面的全被丢掉
    expect(out.buildings).toEqual([{ id: 'zhuzhai', gx: 4, gy: 4, level: 1 }])
  })

  it('等级夹到上限、装饰固定 1 级、扩建夹在 0..8', () => {
    const out = sanitizeHomestead({
      buildings: [
        { id: 'zhuzhai', gx: 4, gy: 4, level: 99 },
        { id: 'shiliu', gx: 7, gy: 4, level: 5 },
      ],
      expansions: 8,
    })
    expect(out.buildings).toEqual([
      { id: 'zhuzhai', gx: 4, gy: 4, level: 3 },
      { id: 'shiliu', gx: 7, gy: 4, level: 1 },
    ])
    expect(out.expansions).toBe(8)
    expect(sanitizeHomestead({ buildings: [], expansions: 99 }).expansions).toBe(8)
    expect(sanitizeHomestead({ buildings: [], expansions: -3 }).expansions).toBe(0)
  })

  it('重叠与超出地块的条目被丢掉，剩下的都还在可放置范围内', () => {
    const out = sanitizeHomestead({
      buildings: [
        { id: 'zhuzhai', gx: 4, gy: 4, level: 1 },
        { id: 'cangku', gx: 5, gy: 4, level: 1 }, // 与主宅重叠
        { id: 'keshe', gx: 11, gy: 11, level: 1 }, // 12×12 之外（要 2 格）
        { id: 'liangtian', gx: 4, gy: 7, level: 1 },
      ],
      expansions: 8,
    })
    expect(out.buildings.map((b) => b.id)).toEqual(['zhuzhai', 'liangtian'])
    const lv = homesteadLevel(out)
    const area = unlockedRect(lv)
    expect(area).toEqual({ gx: 0, gy: 0, w: 12, h: 12 })
    const rects = out.buildings.map((b) => rectOf(b)!)
    for (const r of rects) {
      // 每一栋都落在解锁地块内
      expect(r.gx >= area.gx && r.gy >= area.gy).toBe(true)
      expect(r.gx + r.w <= area.gx + area.w).toBe(true)
      expect(r.gy + r.h <= area.gy + area.h).toBe(true)
    }
    // 彼此不重叠（canPlace 会拿自己和自己比，不能用它验「已摆好的」）
    expect(rectsOverlap(rects[0], rects[1])).toBe(false)
  })
})
