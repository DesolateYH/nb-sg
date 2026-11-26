import { describe, it, expect } from 'vitest'
import { REGIONS } from '../shared/world/regions'
import {
  allProvinceLore, provinceLabel, provinceMyth, provinceDialect, provinceFlag,
  provinceLoreAt, provinceTally, provinceAtlasRows, provinceBanner,
} from '../shared/world/provinceLore'

describe('provinceLore 坐标与坏输入守门', () => {
  it('坐标落在哪带就取哪带域志，坏坐标不给假结果', () => {
    const home = { x: 4970, y: 4800 }
    expect(provinceLoreAt(home.x, home.y)?.id).toBe('bamboo')
    expect(provinceLoreAt(NaN, 0)).toBeNull()
    expect(provinceLoreAt(Infinity, 0)).toBeNull()
    expect(provinceLoreAt(-1, 0)).toBeNull()
    expect(provinceLoreAt(1e9, 1e9)).toBeNull()
  })

  it('计数只认真 id，坏项与重复项按真实次数计', () => {
    const tally = provinceTally(['bamboo', 'creek', 'creek', 'toString', null, 1] as unknown as string[])
    expect(tally.bamboo).toBe(1)
    expect(tally.creek).toBe(2)
    expect(Object.prototype.hasOwnProperty.call(tally, 'toString')).toBe(false)
    expect(provinceTally(null as unknown as string[]).bamboo).toBe(0)
  })
})

describe('provinceLore 与探索进度集成', () => {
  it('图志逐带列出域志与「是否已踏勘」，判据来自 regionDiscovery', () => {
    const rows = provinceAtlasRows([])
    expect(rows.length).toBe(REGIONS.length)
    expect(rows[0]).toMatchObject({ id: 'bamboo', discovered: false })
    expect(rows[0].name).toBe(REGIONS[0].name)
    expect(rows[0].myth.length).toBeGreaterThan(0)
  })

  it('踏勘过溪谷驿站后溪谷带标为已发现，坏输入按空', () => {
    const rows = provinceAtlasRows(['xigu1'])
    expect(rows.find((r) => r.id === 'creek')?.discovered).toBe(true)
    expect(rows.find((r) => r.id === 'ruins')?.discovered).toBe(false)
    expect(provinceAtlasRows(null as unknown as string[])[0].discovered).toBe(false)
  })
})

describe('provinceBanner 展示文案', () => {
  it('首次发现给完整神话，重游给短招呼', () => {
    const first = provinceBanner('bamboo', false)
    expect(first).toContain(REGIONS[0].name)
    expect(first).toContain(provinceMyth('bamboo'))
    expect(first).toContain('初至')
    const again = provinceBanner('bamboo', true)
    expect(again).toContain(provinceDialect('bamboo'))
    expect(again).not.toContain(provinceMyth('bamboo'))
  })

  it('坏 id 不产半截文案，discovered 坏值按重游处理', () => {
    for (const bad of [null, 42, 'toString', 'nope']) expect(provinceBanner(bad, false)).toBe('')
    expect(provinceBanner('bamboo', null as unknown as boolean)).toContain('重游')
  })
})

/** 域志：名字取 REGIONS，风物/方言/旗色为 demo 自创，全部纯数据。 */
describe('provinceLore 核心', () => {
  it('四带各有完整一行，名字与 REGIONS 同源', () => {
    const rows = allProvinceLore()
    expect(rows.length).toBe(REGIONS.length)
    for (let i = 0; i < rows.length; i++) {
      expect(rows[i].id).toBe(REGIONS[i].id)
      expect(rows[i].name).toBe(REGIONS[i].name)
      expect(rows[i].myth.length).toBeGreaterThan(0)
      expect(rows[i].dialect.length).toBeGreaterThan(0)
    }
  })

  it('单项查询与全表一致', () => {
    const row = allProvinceLore()[0]
    expect(provinceLabel(row.id)).toBe(row.name)
    expect(provinceMyth(row.id)).toBe(row.myth)
    expect(provinceDialect(row.id)).toBe(row.dialect)
    expect(provinceFlag(row.id)).toEqual(row.flag)
  })

  it('坏 id 一律给空值，不读原型链', () => {
    for (const bad of [null, undefined, 42, '', 'toString', '__proto__', 'nope']) {
      expect(provinceLabel(bad)).toBe('')
      expect(provinceMyth(bad)).toBe('')
      expect(provinceDialect(bad)).toBe('')
      expect(provinceFlag(bad)).toBeNull()
    }
  })

  it('旗色是合法的 #RRGGBB 且每个域不同', () => {
    const flags = allProvinceLore().map((r) => r.flag)
    for (const f of flags) {
      expect(f.primary).toMatch(/^#[0-9a-f]{6}$/)
      expect(f.accent).toMatch(/^#[0-9a-f]{6}$/)
    }
    expect(new Set(flags.map((f) => f.primary)).size).toBe(flags.length)
  })
})
