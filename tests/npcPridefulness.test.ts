import { describe, it, expect } from 'vitest'
import { PRIDEFULNESSES, pridefulnessOf, pridefulnessLine, pridefulnessLevel, isPrideful, pridefulnessIds } from '../shared/social/npcPridefulness'

describe('NPC 自傲', () => {
  it('每人都有自傲记录', () => {
    for (const key of Object.keys(PRIDEFULNESSES)) {
      const v = pridefulnessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('pridefulnessOf 返回副本，未知给 null', () => {
    const key = Object.keys(PRIDEFULNESSES)[0]
    const v = pridefulnessOf(key)!
    v.text = '污染'
    expect(pridefulnessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(pridefulnessOf(bad)).toBeNull()
      expect(pridefulnessLine(bad)).toBe('')
      expect(pridefulnessLevel(bad)).toBe(0)
      expect(isPrideful(bad)).toBe(false)
    }
  })

  it('pridefulnessIds 与表键一致', () => {
    expect(pridefulnessIds()).toEqual(Object.keys(PRIDEFULNESSES))
  })

  it('pridefulnessLevel / isPrideful 一致', () => {
    for (const key of Object.keys(PRIDEFULNESSES)) expect(pridefulnessLevel(key)).toBe(pridefulnessOf(key)!.level)
    const hit = Object.keys(PRIDEFULNESSES).find((k) => pridefulnessLevel(k) >= 7)!
    expect(isPrideful(hit)).toBe(true)
    expect(isPrideful('nope')).toBe(false)
  })

  it('pridefulnessLine 含文字', () => {
    const key = Object.keys(PRIDEFULNESSES)[0]
    expect(pridefulnessLine(key)).toContain(pridefulnessOf(key)!.text)
  })
})
