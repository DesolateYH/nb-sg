import { describe, it, expect } from 'vitest'
import { SLOPPINESSES, sloppinessOf, sloppinessLine, sloppinessLevel, isSloppy, sloppinessIds } from '../shared/social/npcSloppiness'

describe('NPC 邋遢', () => {
  it('每人都有邋遢记录', () => {
    for (const key of Object.keys(SLOPPINESSES)) {
      const v = sloppinessOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('sloppinessOf 返回副本，未知给 null', () => {
    const key = Object.keys(SLOPPINESSES)[0]
    const v = sloppinessOf(key)!
    v.text = '污染'
    expect(sloppinessOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(sloppinessOf(bad)).toBeNull()
      expect(sloppinessLine(bad)).toBe('')
      expect(sloppinessLevel(bad)).toBe(0)
      expect(isSloppy(bad)).toBe(false)
    }
  })

  it('sloppinessIds 与表键一致', () => {
    expect(sloppinessIds()).toEqual(Object.keys(SLOPPINESSES))
  })

  it('sloppinessLevel / isSloppy 一致', () => {
    for (const key of Object.keys(SLOPPINESSES)) expect(sloppinessLevel(key)).toBe(sloppinessOf(key)!.level)
    const hit = Object.keys(SLOPPINESSES).find((k) => sloppinessLevel(k) >= 6)!
    expect(isSloppy(hit)).toBe(true)
    expect(isSloppy('nope')).toBe(false)
  })

  it('sloppinessLine 含文字', () => {
    const key = Object.keys(SLOPPINESSES)[0]
    expect(sloppinessLine(key)).toContain(sloppinessOf(key)!.text)
  })
})
