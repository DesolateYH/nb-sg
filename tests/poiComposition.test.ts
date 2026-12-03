import { describe, expect, it } from 'vitest'
import { poiComposition, POI_RADIUS } from '../shared/world/poiComposition'
import { WAYSTATIONS } from '../shared/waystation'
import { MOB_SPAWNS, MOBS } from '../shared/mobs'
import { GATHER_NODES } from '../shared/gather'
import { ITEMS } from '../shared/items'

describe('poiComposition', () => {
  it('未知 / 非字符串 id 返回 null（含原型链键）', () => {
    expect(poiComposition(undefined)).toBeNull()
    expect(poiComposition(7)).toBeNull()
    expect(poiComposition('nope')).toBeNull()
    expect(poiComposition('constructor')).toBeNull()
    expect(poiComposition('__proto__')).toBeNull()
  })

  it('每座驿站都给出名字与一行摘要，摘要不含 NaN / undefined', () => {
    for (const w of WAYSTATIONS) {
      const c = poiComposition(w.id)
      expect(c).not.toBeNull()
      expect(c!.id).toBe(w.id)
      expect(c!.name).toBe(w.name)
      expect(c!.summary).not.toMatch(/NaN|undefined/)
    }
  })

  it('怪物按种类计数，与直线半径内的暴力统计一致，精英单独计', () => {
    for (const w of WAYSTATIONS) {
      const want = new Map<string, number>()
      let wantElite = 0
      for (const s of MOB_SPAWNS) {
        if (Math.hypot(s.x - w.x, s.y - w.y) > POI_RADIUS) continue
        want.set(s.type, (want.get(s.type) ?? 0) + 1)
        if (s.elite) wantElite++
      }
      const c = poiComposition(w.id)!
      const got = new Map(c.mobs.map((m) => [m.type, m.count]))
      expect(got).toEqual(want)
      expect(c.mobs.reduce((a, m) => a + m.elites, 0)).toBe(wantElite)
      for (const m of c.mobs) expect(m.name).toBe(MOBS[m.type as keyof typeof MOBS].name)
    }
  })

  it('采集点按物品计数，物品名取自 ITEMS', () => {
    for (const w of WAYSTATIONS) {
      const want = new Map<string, number>()
      for (const n of GATHER_NODES) {
        if (Math.hypot(n.x - w.x, n.y - w.y) > POI_RADIUS) continue
        want.set(n.item, (want.get(n.item) ?? 0) + 1)
      }
      const c = poiComposition(w.id)!
      expect(new Map(c.gather.map((g) => [g.item, g.count]))).toEqual(want)
      for (const g of c.gather) expect(g.itemName).toBe(ITEMS[g.item as keyof typeof ITEMS].name)
    }
  })

  it('摘要写出怪物总数；周边无怪时明说没有怪', () => {
    const c = poiComposition(WAYSTATIONS[0].id)!
    const total = c.mobs.reduce((a, m) => a + m.count, 0)
    if (total > 0) expect(c.summary).toContain(`${total} 只怪`)
    else expect(c.summary).toContain('没有怪')
  })
})
