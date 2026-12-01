import { describe, it, expect } from 'vitest'
import { R8D2843, r8d2843Of, r8d2843Line, r8d2843Level, isR8D2843, r8d2843Ids } from '../shared/social/npcR8d2843'

describe('NPC 谨慎肃', () => {
  it('每人都有谨慎肃记录', () => {
    for (const key of Object.keys(R8D2843)) {
      const v = r8d2843Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2843Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2843)[0]
    const v = r8d2843Of(key)!
    v.text = '污染'
    expect(r8d2843Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2843Of(bad)).toBeNull()
      expect(r8d2843Line(bad)).toBe('')
      expect(r8d2843Level(bad)).toBe(0)
      expect(isR8D2843(bad)).toBe(false)
    }
  })

  it('r8d2843Ids 与表键一致', () => {
    expect(r8d2843Ids()).toEqual(Object.keys(R8D2843))
  })

  it('r8d2843Level / isR8D2843 一致', () => {
    for (const key of Object.keys(R8D2843)) expect(r8d2843Level(key)).toBe(r8d2843Of(key)!.level)
    const hit = Object.keys(R8D2843).find((k) => r8d2843Level(k) >= 3)!
    expect(isR8D2843(hit)).toBe(true)
    expect(isR8D2843('nope')).toBe(false)
  })

  it('r8d2843Line 含文字', () => {
    const key = Object.keys(R8D2843)[0]
    expect(r8d2843Line(key)).toContain(r8d2843Of(key)!.text)
  })
})
