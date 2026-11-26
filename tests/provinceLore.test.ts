import { describe, it, expect } from 'vitest'
import { REGIONS } from '../shared/world/regions'
import {
  allProvinceLore, provinceLabel, provinceMyth, provinceDialect, provinceFlag,
  provinceLoreAt, provinceTally, provinceAtlasRows, provinceBanner,
  auditProvinceRows, auditProvinceLore, type ProvinceLore,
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

/** 不变量审计：健康数据无问题，坏数据能被逐条抓出。 */
describe('provinceLore 不变量审计', () => {
  it('当前内部表与 REGIONS 一一对应，审计为空', () => {
    expect(auditProvinceLore()).toEqual([])
  })

  it('缺带、多余带、重复带都能被 auditProvinceRows 抓出', () => {
    const rows = allProvinceLore()
    expect(auditProvinceRows(rows)).toEqual([])
    const missing = auditProvinceRows(rows.slice(1))
    expect(missing.some((s) => s.includes('缺带'))).toBe(true)
    const extra = auditProvinceRows([
      ...rows,
      { ...rows[0], id: 'nope' as never, flag: { ...rows[0].flag, primary: '#111111' } },
    ])
    expect(extra.some((s) => s.includes('多余'))).toBe(true)
    const dup = auditProvinceRows([...rows, { ...rows[0] }])
    expect(dup.some((s) => s.includes('重复带'))).toBe(true)
  })

  it('空神话/方言、非法旗色、重复主色都能被抓出', () => {
    const rows = allProvinceLore()
    const blank = rows.map((r, i) => (i === 0 ? { ...r, myth: '  ', dialect: '' } : { ...r }))
    const blankIssues = auditProvinceRows(blank)
    expect(blankIssues.some((s) => s.includes('神话为空'))).toBe(true)
    expect(blankIssues.some((s) => s.includes('方言为空'))).toBe(true)
    const badHex = rows.map((r, i) =>
      i === 0 ? { ...r, flag: { primary: '#xyz', accent: 'red' } } : { ...r },
    )
    const hexIssues = auditProvinceRows(badHex)
    expect(hexIssues.some((s) => s.includes('主旗色非法'))).toBe(true)
    expect(hexIssues.some((s) => s.includes('辅旗色非法'))).toBe(true)
    const dupFlag = rows.map((r, i) =>
      i === 1 ? { ...r, flag: { ...r.flag, primary: rows[0].flag.primary } } : { ...r },
    )
    expect(auditProvinceRows(dupFlag).some((s) => s.includes('重复'))).toBe(true)
  })

  it('非数组输入不抛错，给出可读问题', () => {
    expect(auditProvinceRows(null as unknown as ProvinceLore[]).length).toBeGreaterThan(0)
  })

  it('坏行带抛错 getter 时不抛异常，仍返回问题清单', () => {
    const base = allProvinceLore()
    const hostileId = [...base] as ProvinceLore[]
    Object.defineProperty(hostileId[0], 'id', { get() { throw new Error('boom') } })
    expect(() => auditProvinceRows(hostileId)).not.toThrow()
    expect(auditProvinceRows(hostileId).length).toBeGreaterThan(0)

    const hostileFlag = [...base] as ProvinceLore[]
    Object.defineProperty(hostileFlag[1], 'flag', { get() { throw new Error('boom') } })
    expect(() => auditProvinceRows(hostileFlag)).not.toThrow()

    const hostilePrimary = [...base] as ProvinceLore[]
    Object.defineProperty(hostilePrimary[2].flag, 'primary', { get() { throw new Error('boom') } })
    expect(() => auditProvinceRows(hostilePrimary)).not.toThrow()
  })

  it('不可转字符串的坏 id 不抛错，按多余带计入', () => {
    const rows = allProvinceLore().map((r) => ({ ...r, flag: { ...r.flag } }))
    ;(rows[0] as unknown as Record<string, unknown>).id = Object.create(null)
    expect(() => auditProvinceRows(rows)).not.toThrow()
    expect(auditProvinceRows(rows).some((s) => s.includes('多余'))).toBe(true)
  })

  it('撤销的 Proxy 入参不抛错，给出可读问题', () => {
    const revocable = Proxy.revocable([] as ProvinceLore[], {})
    revocable.revoke()
    expect(() => auditProvinceRows(revocable.proxy)).not.toThrow()
    expect(auditProvinceRows(revocable.proxy).length).toBeGreaterThan(0)
  })
})
