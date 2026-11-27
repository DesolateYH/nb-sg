import { describe, it, expect } from 'vitest'
import { SIMPLEMINDS, simpleMindOf, simpleMindLine, simpleMindLevel, isSimpleMind, simpleMindIds } from '../shared/social/npcSimpleMind'

describe('NPC 头脑简单', () => {
  it('每人都有头脑简单记录', () => {
    for (const key of Object.keys(SIMPLEMINDS)) {
      const v = simpleMindOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('simpleMindOf 返回副本，未知给 null', () => {
    const key = Object.keys(SIMPLEMINDS)[0]
    const v = simpleMindOf(key)!
    v.text = '污染'
    expect(simpleMindOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(simpleMindOf(bad)).toBeNull()
      expect(simpleMindLine(bad)).toBe('')
      expect(simpleMindLevel(bad)).toBe(0)
      expect(isSimpleMind(bad)).toBe(false)
    }
  })

  it('simpleMindIds 与表键一致', () => {
    expect(simpleMindIds()).toEqual(Object.keys(SIMPLEMINDS))
  })

  it('simpleMindLevel / isSimpleMind 一致', () => {
    for (const key of Object.keys(SIMPLEMINDS)) expect(simpleMindLevel(key)).toBe(simpleMindOf(key)!.level)
    const hit = Object.keys(SIMPLEMINDS).find((k) => simpleMindLevel(k) >= 6)!
    expect(isSimpleMind(hit)).toBe(true)
    expect(isSimpleMind('nope')).toBe(false)
  })

  it('simpleMindLine 含文字', () => {
    const key = Object.keys(SIMPLEMINDS)[0]
    expect(simpleMindLine(key)).toContain(simpleMindOf(key)!.text)
  })
})
