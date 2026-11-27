import { describe, it, expect } from 'vitest'
import { STINGIES, stingyOf, stingyLine, stingyLevel, isStingy, stingyIds } from '../shared/social/npcStingy'

describe('NPC 吝啬', () => {
  it('每人都有吝啬记录', () => {
    for (const key of Object.keys(STINGIES)) {
      const v = stingyOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('stingyOf 返回副本，未知给 null', () => {
    const key = Object.keys(STINGIES)[0]
    const v = stingyOf(key)!
    v.text = '污染'
    expect(stingyOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(stingyOf(bad)).toBeNull()
      expect(stingyLine(bad)).toBe('')
      expect(stingyLevel(bad)).toBe(0)
      expect(isStingy(bad)).toBe(false)
    }
  })

  it('stingyIds 与表键一致', () => {
    expect(stingyIds()).toEqual(Object.keys(STINGIES))
  })

  it('stingyLevel / isStingy 一致', () => {
    for (const key of Object.keys(STINGIES)) expect(stingyLevel(key)).toBe(stingyOf(key)!.level)
    const hit = Object.keys(STINGIES).find((k) => stingyLevel(k) >= 6)!
    expect(isStingy(hit)).toBe(true)
    expect(isStingy('nope')).toBe(false)
  })

  it('stingyLine 含文字', () => {
    const key = Object.keys(STINGIES)[0]
    expect(stingyLine(key)).toContain(stingyOf(key)!.text)
  })
})
