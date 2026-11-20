import { describe, it, expect } from 'vitest'
import {
  HOMESTEAD_PLOT_W,
  HOMESTEAD_PLOT_H,
  HOMESTEAD_MAX_LEVEL,
  HOMESTEAD_MAX_BUILDING_LEVEL,
  BUILDING_DEFS,
  buildingDef,
  isBuildingId,
  buildingsOfCategory,
  isDecor,
  isProducer,
} from '../shared/homestead/catalog'
import { ITEMS } from '../shared/items'

describe('家园目录', () => {
  it('地块与等级常量是正整数，网格放得下最大的建筑', () => {
    expect(HOMESTEAD_PLOT_W).toBeGreaterThan(0)
    expect(HOMESTEAD_PLOT_H).toBeGreaterThan(0)
    expect(Number.isInteger(HOMESTEAD_PLOT_W)).toBe(true)
    expect(Number.isInteger(HOMESTEAD_PLOT_H)).toBe(true)
    expect(HOMESTEAD_MAX_LEVEL).toBeGreaterThanOrEqual(HOMESTEAD_MAX_BUILDING_LEVEL)
    const maxW = Math.max(...BUILDING_DEFS.map((d) => d.w))
    const maxH = Math.max(...BUILDING_DEFS.map((d) => d.h))
    expect(maxW).toBeLessThanOrEqual(HOMESTEAD_PLOT_W)
    expect(maxH).toBeLessThanOrEqual(HOMESTEAD_PLOT_H)
  })

  it('目录 id 唯一 —— 两个条目同 id 会让摆放与查询指向不同定义', () => {
    const ids = BUILDING_DEFS.map((d) => d.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('每个条目的尺寸是 1..4 的整数，成本是非负整数，解锁档位在 1..MAX 内', () => {
    for (const d of BUILDING_DEFS) {
      expect(Number.isInteger(d.w), d.id).toBe(true)
      expect(Number.isInteger(d.h), d.id).toBe(true)
      expect(d.w, d.id).toBeGreaterThanOrEqual(1)
      expect(d.w, d.id).toBeLessThanOrEqual(4)
      expect(d.h, d.id).toBeGreaterThanOrEqual(1)
      expect(d.h, d.id).toBeLessThanOrEqual(4)
      expect(Number.isInteger(d.cost), d.id).toBe(true)
      expect(d.cost, d.id).toBeGreaterThanOrEqual(0)
      expect(d.level, d.id).toBeGreaterThanOrEqual(1)
      expect(d.level, d.id).toBeLessThanOrEqual(HOMESTEAD_MAX_LEVEL)
      expect(d.name.length, d.id).toBeGreaterThan(0)
    }
  })

  it('产出建筑必须有产出物、正产量与正周期；非产出建筑三者皆无', () => {
    for (const d of BUILDING_DEFS) {
      const producer = isProducer(d.id)
      if (producer) {
        expect(d.item, d.id).toBeTruthy()
        expect(ITEMS[d.item!], d.id).toBeDefined()
        expect(d.yield, d.id).toBeGreaterThan(0)
        expect(Number.isInteger(d.yield), d.id).toBe(true)
        expect(d.cycleS, d.id).toBeGreaterThan(0)
        expect(Number.isInteger(d.cycleS), d.id).toBe(true)
      } else {
        expect(d.item, d.id).toBeUndefined()
        expect(d.yield, d.id).toBeUndefined()
        expect(d.cycleS, d.id).toBeUndefined()
      }
    }
  })

  it('装饰有正装饰分且无产出；非装饰无装饰分', () => {
    for (const d of BUILDING_DEFS) {
      if (isDecor(d.id)) {
        expect(d.charm, d.id).toBeGreaterThan(0)
        expect(isProducer(d.id), d.id).toBe(false)
      } else {
        expect(d.charm, d.id).toBeUndefined()
      }
    }
  })

  it('五行元素取值受限 —— 拼错的元素会让风水规则静默失效', () => {
    const allowed = new Set(['jin', 'mu', 'shui', 'huo', 'tu'])
    for (const d of BUILDING_DEFS) expect(allowed.has(d.element), d.id).toBe(true)
  })

  it('至少有一个 1 级可造建筑作起点，且每个类别都有条目', () => {
    expect(BUILDING_DEFS.some((d) => d.level === 1 && !isDecor(d.id))).toBe(true)
    for (const cat of ['residence', 'farm', 'husbandry', 'workshop', 'storage', 'decor']) {
      expect(buildingsOfCategory(cat as never).length, cat).toBeGreaterThan(0)
    }
  })

  it('查表只认自有 id —— null、数字、原型链键一律查不到', () => {
    expect(buildingDef('zhuzhai')).toBe(BUILDING_DEFS[0])
    expect(buildingDef('__proto__')).toBeNull()
    expect(buildingDef('toString')).toBeNull()
    expect(buildingDef('not-a-building')).toBeNull()
    expect(buildingDef(null as never)).toBeNull()
    expect(buildingDef(123 as never)).toBeNull()
  })

  it('isBuildingId 是真类型守卫：已知 id 为真，未知/危险键为假', () => {
    expect(isBuildingId('zhuzhai')).toBe(true)
    expect(isBuildingId('liangtian')).toBe(true)
    expect(isBuildingId('__proto__')).toBe(false)
    expect(isBuildingId('')).toBe(false)
    expect(isBuildingId(undefined)).toBe(false)
    expect(isBuildingId({})).toBe(false)
  })

  it('buildingsOfCategory 过滤结果只含该类别，且不返回装饰以外的类别串味', () => {
    const decor = buildingsOfCategory('decor')
    expect(decor.length).toBeGreaterThan(0)
    expect(decor.every((d) => d.category === 'decor')).toBe(true)
    const farms = buildingsOfCategory('farm')
    expect(farms.every((d) => d.category === 'farm' && isProducer(d.id))).toBe(true)
    expect(buildingsOfCategory('__proto__' as never)).toEqual([])
  })
})
