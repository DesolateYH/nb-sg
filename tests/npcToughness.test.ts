import { describe, it, expect } from 'vitest'
import { TOUGHNESSS, toughnessOf, toughnessLine, toughnessLevel, isTough, toughnessIds } from '../shared/social/npcToughness'

describe('NPC 皮实', () => {
  it('每人都有皮实记录', () => {
    for (const key of Object.keys(TOUGHNESSS)) {
      const v = toughnessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('toughnessOf 返回副本，未知给 null', () => {
    const key = Object.keys(TOUGHNESSS)[0]
    const v = toughnessOf(key)!
    v.text = '污染'
    expect(toughnessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(toughnessOf(bad)).toBeNull()
      expect(toughnessLine(bad)).toBe('')
      expect(toughnessLevel(bad)).toBe(0)
      expect(isTough(bad)).toBe(false)
    }
  })

  it('toughnessIds 与表键一致', () => {
    expect(toughnessIds()).toEqual(Object.keys(TOUGHNESSS))
  })

  it('toughnessLevel / isTough 一致', () => {
    for (const key of Object.keys(TOUGHNESSS)) expect(toughnessLevel(key)).toBe(toughnessOf(key)!.level)
    const hit = Object.keys(TOUGHNESSS).find((k) => toughnessLevel(k) >= 6)!
    expect(isTough(hit)).toBe(true)
    expect(isTough('nope')).toBe(false)
  })

  it('toughnessLine 含文字', () => {
    const key = Object.keys(TOUGHNESSS)[0]
    expect(toughnessLine(key)).toContain(toughnessOf(key)!.text)
  })
})
