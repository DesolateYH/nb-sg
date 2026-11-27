import { describe, it, expect } from 'vitest'
import { FRUGALITIES, frugalityOf, frugalityLine, frugalityLevel, isFrugal, frugalityIds } from '../shared/social/npcFrugality'

describe('NPC 节俭', () => {
  it('每人都有节俭记录', () => {
    for (const key of Object.keys(FRUGALITIES)) {
      const v = frugalityOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('frugalityOf 返回副本，未知给 null', () => {
    const key = Object.keys(FRUGALITIES)[0]
    const v = frugalityOf(key)!
    v.text = '污染'
    expect(frugalityOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(frugalityOf(bad)).toBeNull()
      expect(frugalityLine(bad)).toBe('')
      expect(frugalityLevel(bad)).toBe(0)
      expect(isFrugal(bad)).toBe(false)
    }
  })

  it('frugalityIds 与表键一致', () => {
    expect(frugalityIds()).toEqual(Object.keys(FRUGALITIES))
  })

  it('frugalityLevel / isFrugal 一致', () => {
    for (const key of Object.keys(FRUGALITIES)) expect(frugalityLevel(key)).toBe(frugalityOf(key)!.level)
    const hit = Object.keys(FRUGALITIES).find((k) => frugalityLevel(k) >= 7)!
    expect(isFrugal(hit)).toBe(true)
    expect(isFrugal('nope')).toBe(false)
  })

  it('frugalityLine 含文字', () => {
    const key = Object.keys(FRUGALITIES)[0]
    expect(frugalityLine(key)).toContain(frugalityOf(key)!.text)
  })
})
