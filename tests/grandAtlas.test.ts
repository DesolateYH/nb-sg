/**
 * 九域图志汇总（shared/world/grandAtlas.ts）的行为测试。
 *
 * 把既有 atlas / census / 港口 / 幽墟 / 商路五张表汇总成一份可读索引，
 * 全部现算、每次返回新数组，不进协议、不进存档。
 */
import { describe, expect, it } from 'vitest'
import {
  grandAtlas, grandAtlasCounts,
  atlasRegionOf, atlasPortOf, atlasLayerAt, atlasRouteOf, atlasLandmarkAt,
  grandAtlasLinks, grandAtlasText, grandAtlasLegend,
  auditGrandAtlasData, auditGrandAtlas,
  type GrandAtlas,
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

describe('grandAtlas —— 查询坏值守门', () => {
  const a = grandAtlas()

  it('按 id 查区/港/路，坏 id 与原型链键返回 null', () => {
    expect(atlasRegionOf(a, a.regions[0].id)).toBe(a.regions[0])
    expect(atlasPortOf(a, a.ports[0].id)).toBe(a.ports[0])
    expect(atlasRouteOf(a, a.routes[0].id)).toBe(a.routes[0])
    for (const bad of ['toString', '__proto__', '', 'no-such', 42, null] as unknown as string[]) {
      expect(atlasRegionOf(a, bad)).toBeNull()
      expect(atlasPortOf(a, bad)).toBeNull()
      expect(atlasRouteOf(a, bad)).toBeNull()
    }
  })

  it('按序查层/地标，非整数与越界下标返回 null，负数不折回末尾', () => {
    expect(atlasLayerAt(a, 0)).toBe(a.layers[0])
    expect(atlasLandmarkAt(a, 0)).toBe(a.landmarks[0])
    for (const bad of [-1, 0.5, NaN, Infinity]) {
      expect(atlasLayerAt(a, bad)).toBeNull()
      expect(atlasLandmarkAt(a, bad)).toBeNull()
    }
    expect(atlasLayerAt(a, a.layers.length)).toBeNull()
    expect(atlasLayerAt(a, a.layers.length + 1)).toBeNull()
    expect(atlasLandmarkAt(a, a.landmarks.length)).toBeNull()
    expect(atlasLandmarkAt(a, a.landmarks.length + 1)).toBeNull()
  })

  it('坏汇总对象不抛 TypeError，一律 null', () => {
    for (const bad of [null, undefined, {}, 42] as unknown as Parameters<typeof atlasLayerAt>[0][]) {
      expect(() => atlasRegionOf(bad, 'x')).not.toThrow()
      expect(atlasRegionOf(bad, 'x')).toBeNull()
      expect(atlasPortOf(bad, 'x')).toBeNull()
      expect(atlasRouteOf(bad, 'x')).toBeNull()
      expect(atlasLayerAt(bad, 0)).toBeNull()
      expect(atlasLandmarkAt(bad, 0)).toBeNull()
    }
  })
})

describe('grandAtlas —— 与既有表交叉引用', () => {
  const a = grandAtlas()

  it('交叉行数 = 商路 + 地标 + 层级，逐行带上源表真名', () => {
    const links = grandAtlasLinks(a)
    expect(links).toHaveLength(a.routes.length + a.landmarks.length + a.layers.length)
    const sea = a.routes.find((r) => r.mode === 'sea')!
    const seaLink = links.find((l) => l.kind === 'route' && l.id === sea.id)!
    expect(seaLink.label).toContain(atlasPortOf(a, sea.from)!.name)
    expect(seaLink.label).toContain(atlasPortOf(a, sea.to)!.name)
    expect(seaLink.detail).toContain(`${sea.tariff}`)
    const lm = a.landmarks[0]
    const lmLink = links.find((l) => l.kind === 'landmark' && l.id === lm.id)!
    expect(lmLink.label).toBe(lm.name)
    expect(lmLink.detail).toContain(atlasRegionOf(a, lm.band)!.name)
    expect(links.filter((l) => l.kind === 'layer')).toHaveLength(a.layers.length)
  })

  it('坏汇总对象给空数组，重复调用逐字确定', () => {
    expect(grandAtlasLinks(null)).toEqual([])
    expect(grandAtlasLinks(undefined)).toEqual([])
    expect(grandAtlasLinks({} as never)).toEqual([])
    expect(grandAtlasLinks(a)).toEqual(grandAtlasLinks(a))
  })
})

describe('grandAtlas —— 图志文案与图例', () => {
  const a = grandAtlas()

  it('摘要串带六栏计数与全部分区名，坏汇总给空串', () => {
    const text = grandAtlasText(a)
    const c = grandAtlasCounts()
    for (const n of [c.regions, c.towns, c.landmarks, c.ports, c.layers, c.routes]) {
      expect(text).toContain(`${n}`)
    }
    for (const r of a.regions) expect(text).toContain(r.name)
    expect(grandAtlasText(null)).toBe('')
    expect(grandAtlasText({} as never)).toBe('')
  })

  it('图例逐带给出色号与普查计数，坏汇总空数组，每次新数组', () => {
    const rows = grandAtlasLegend(a)
    expect(rows).toHaveLength(a.regions.length)
    for (const r of rows) {
      expect(Number.isFinite(r.fill)).toBe(true)
      expect(r.name.length).toBeGreaterThan(0)
      expect(r.mobs + r.gather + r.waystations + r.landmarks).toBeGreaterThanOrEqual(0)
    }
    expect(grandAtlasLegend(null)).toEqual([])
    const again = grandAtlasLegend(a)
    expect(again).not.toBe(rows)
    rows[0].name = '改过'
    expect(grandAtlasLegend(a)[0].name).not.toBe('改过')
  })
})

describe('grandAtlas 审计 —— R5 不变量', () => {
  it('真汇总零问题，报告计数正确且两次调用逐字相等', () => {
    expect(auditGrandAtlasData()).toEqual([])
    const report = auditGrandAtlas()
    expect(report.ok).toBe(true)
    expect(report.problems).toEqual([])
    expect(report.regions).toBe(grandAtlas().regions.length)
    expect(report.routes).toBe(grandAtlas().routes.length)
    expect(report.deterministic).toBe(true)
    expect(report).toEqual(auditGrandAtlas())
  })

  it('注入坏汇总：重复 id / 坏带 / 坏坐标 / 坏层级 / 坏关税 / 普查不平都被抓出', () => {
    const a = grandAtlas()
    const bad = {
      ...a,
      regions: [{ ...a.regions[0] }, { ...a.regions[0] }],
      landmarks: [{ ...a.landmarks[0], band: 'no-such', x: NaN }],
      ports: [{ ...a.ports[0], y: Infinity }],
      layers: [{ ...a.layers[0], index: -1 }],
      routes: [{ ...a.routes[0], tariff: 0 }],
      census: { ...a.census, mobs: a.census.mobs + 1 },
    } as unknown as GrandAtlas
    const problems = auditGrandAtlasData(bad)
    expect(problems.some((p) => p.includes('重复'))).toBe(true)
    expect(problems.some((p) => p.includes('带'))).toBe(true)
    expect(problems.some((p) => p.includes('坐标'))).toBe(true)
    expect(problems.some((p) => p.includes('层级'))).toBe(true)
    expect(problems.some((p) => p.includes('关税'))).toBe(true)
    expect(problems.some((p) => p.includes('普查'))).toBe(true)
    expect(auditGrandAtlasData(null)).toEqual(['汇总对象非法'])
  })

  it('地标带与坐标不符：ringAt 判带和自称带不一致被抓出', () => {
    const a = grandAtlas()
    const lm = a.landmarks[0]
    const wrongBand = a.landmarks.find((l) => l.band !== lm.band)!.band
    const bad = { ...a, landmarks: [{ ...lm, band: wrongBand }] } as unknown as GrandAtlas
    const problems = auditGrandAtlasData(bad)
    expect(problems.some((p) => p.includes('错带'))).toBe(true)
  })

  it('非有限坐标只报坐标非法，不误报成错带', () => {
    const a = grandAtlas()
    const bad = {
      ...a,
      landmarks: [{ ...a.landmarks[0], band: 'scree', x: NaN }],
    } as unknown as GrandAtlas
    const problems = auditGrandAtlasData(bad)
    expect(problems.some((p) => p.includes('坐标非法'))).toBe(true)
    expect(problems.some((p) => p.includes('错带'))).toBe(false)
  })

  it('海路端点不在港口表里被抓出，陆路端点不按港口查', () => {
    const a = grandAtlas()
    const sea = a.routes.find((r) => r.mode === 'sea')!
    const land = a.routes.find((r) => r.mode === 'land')!
    const bad = {
      ...a,
      routes: [{ ...sea, to: 'no-such-port' }, { ...land, to: 'no-such-station' }],
    } as unknown as GrandAtlas
    const problems = auditGrandAtlasData(bad)
    expect(problems.some((p) => p.includes('端点') && p.includes(sea.id))).toBe(true)
    expect(problems.some((p) => p.includes(land.id))).toBe(false)
  })

  it('海路端点为坏类型也不抛错，仍报端点问题', () => {
    const a = grandAtlas()
    const sea = a.routes.find((r) => r.mode === 'sea')!
    const bad = { ...a, routes: [{ ...sea, to: Symbol('bad') }] } as unknown as GrandAtlas
    expect(() => auditGrandAtlasData(bad)).not.toThrow()
    const problems = auditGrandAtlasData(bad)
    expect(problems.some((p) => p.includes('端点'))).toBe(true)
  })

  it('地标坐标在图外被抓出，复用 auditLandmarks 的在图内判据', () => {
    const a = grandAtlas()
    const bad = {
      ...a,
      landmarks: [{ ...a.landmarks[0], band: 'scree', x: 9600 * 2, y: 4800 }],
    } as unknown as GrandAtlas
    const problems = auditGrandAtlasData(bad)
    expect(problems.some((p) => p.includes('出图'))).toBe(true)
    expect(auditGrandAtlasData()).toEqual([])
  })

  it('海路端点港口存在但没有真名被抓出，真汇总干净且不改写输入', () => {
    const a = grandAtlas()
    const sea = a.routes.find((r) => r.mode === 'sea')!
    const bad = {
      ...a,
      ports: a.ports.map((p) => (p.id === sea.from ? { ...p, name: '' } : p)),
    } as unknown as GrandAtlas
    const snapshot = JSON.stringify(bad)
    const problems = auditGrandAtlasData(bad)
    expect(problems.some((p) => p.includes('真名') && p.includes(sea.id))).toBe(true)
    expect(auditGrandAtlasData(bad)).toEqual(problems)
    expect(JSON.stringify(bad)).toBe(snapshot)
    expect(auditGrandAtlasData()).toEqual([])
  })
})
