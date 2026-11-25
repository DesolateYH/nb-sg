/**
 * 九域图志汇总（shared/world/grandAtlas.ts）的行为测试。
 *
 * 把既有 atlas / census / 港口 / 幽墟 / 商路五张表汇总成一份可读索引，
 * 全部现算、每次返回新数组，不进协议、不进存档。
 */
import { describe, expect, it } from 'vitest'
import {
  grandAtlas, grandAtlasCounts,
} from '../shared/world/grandAtlas'
import { worldAtlas } from '../shared/world/atlas'
import { mapCensus } from '../shared/world/census'
import { REGIONS } from '../shared/world/regions'
import { PORTS } from '../shared/world/coastline'
import { LAYERS } from '../shared/world/underworld'
import { TRADE_ROUTES } from '../shared/world/tradeRoutes'

describe('grandAtlas —— 五表汇总核心', () => {
  it('逐表条数与既有源表一致，census 直接取既有普查', () => {
    const a = grandAtlas()
    const atlas = worldAtlas()
    expect(a.regions).toHaveLength(REGIONS.length)
    expect(a.towns).toHaveLength(atlas.towns.length)
    expect(a.landmarks).toHaveLength(atlas.landmarks.length)
    expect(a.census).toEqual(mapCensus())
    expect(a.ports).toHaveLength(PORTS.length)
    expect(a.layers).toHaveLength(LAYERS.length)
    expect(a.routes).toHaveLength(TRADE_ROUTES.length)
  })

  it('汇总计数由各表现算，逐字段与表长相等', () => {
    const c = grandAtlasCounts()
    expect(c.regions).toBe(REGIONS.length)
    expect(c.ports).toBe(PORTS.length)
    expect(c.layers).toBe(LAYERS.length)
    expect(c.routes).toBe(TRADE_ROUTES.length)
    expect(c.landmarks).toBe(grandAtlas().landmarks.length)
    expect(c.total).toBe(c.regions + c.towns + c.landmarks + c.ports + c.layers + c.routes)
  })

  it('每次返回新数组，调用方改动不污染下一次', () => {
    const first = grandAtlas()
    first.regions[0].name = '改过'
    first.ports[0].name = '改过'
    first.routes[0].id = '改过'
    const second = grandAtlas()
    expect(second.regions[0].name).not.toBe('改过')
    expect(second.ports[0].name).not.toBe('改过')
    expect(second.routes[0].id).not.toBe('改过')
    expect(grandAtlas()).toEqual(grandAtlas())
  })
})
