import { describe, it, expect } from 'vitest'
import { REGIONS } from '../shared/world/regions'
import {
  allProvinceLore, provinceLabel, provinceMyth, provinceDialect, provinceFlag,
} from '../shared/world/provinceLore'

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
