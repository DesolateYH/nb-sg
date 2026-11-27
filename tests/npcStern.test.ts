import { describe, it, expect } from 'vitest'
import { STERNS, sternOf, sternLine, sternLevel, isStern, sternIds } from '../shared/social/npcStern'

describe('NPC 严厉', () => {
  it('每人都有严厉记录', () => {
    for (const key of Object.keys(STERNS)) {
      const v = sternOf(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('sternOf 返回副本，未知给 null', () => {
    const key = Object.keys(STERNS)[0]
    const v = sternOf(key)!
    v.text = '污染'
    expect(sternOf(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(sternOf(bad)).toBeNull()
      expect(sternLine(bad)).toBe('')
      expect(sternLevel(bad)).toBe(0)
      expect(isStern(bad)).toBe(false)
    }
  })

  it('sternIds 与表键一致', () => {
    expect(sternIds()).toEqual(Object.keys(STERNS))
  })

  it('sternLevel / isStern 一致', () => {
    for (const key of Object.keys(STERNS)) expect(sternLevel(key)).toBe(sternOf(key)!.level)
    const hit = Object.keys(STERNS).find((k) => sternLevel(k) >= 6)!
    expect(isStern(hit)).toBe(true)
    expect(isStern('nope')).toBe(false)
  })

  it('sternLine 含文字', () => {
    const key = Object.keys(STERNS)[0]
    expect(sternLine(key)).toContain(sternOf(key)!.text)
  })
})
