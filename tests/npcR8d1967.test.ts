import { describe, it, expect } from 'vitest'
import { R8D1967, r8d1967Of, r8d1967Line, r8d1967Level, isR8D1967, r8d1967Ids } from '../shared/social/npcR8d1967'

describe('NPC 自立怀', () => {
  it('每人都有自立怀记录', () => {
    for (const key of Object.keys(R8D1967)) {
      const v = r8d1967Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1967Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1967)[0]
    const v = r8d1967Of(key)!
    v.text = '污染'
    expect(r8d1967Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1967Of(bad)).toBeNull()
      expect(r8d1967Line(bad)).toBe('')
      expect(r8d1967Level(bad)).toBe(0)
      expect(isR8D1967(bad)).toBe(false)
    }
  })

  it('r8d1967Ids 与表键一致', () => {
    expect(r8d1967Ids()).toEqual(Object.keys(R8D1967))
  })

  it('r8d1967Level / isR8D1967 一致', () => {
    for (const key of Object.keys(R8D1967)) expect(r8d1967Level(key)).toBe(r8d1967Of(key)!.level)
    const hit = Object.keys(R8D1967).find((k) => r8d1967Level(k) >= 2)!
    expect(isR8D1967(hit)).toBe(true)
    expect(isR8D1967('nope')).toBe(false)
  })

  it('r8d1967Line 含文字', () => {
    const key = Object.keys(R8D1967)[0]
    expect(r8d1967Line(key)).toContain(r8d1967Of(key)!.text)
  })
})
