import { describe, it, expect } from 'vitest'
import { R8D1797, r8d1797Of, r8d1797Line, r8d1797Level, isR8D1797, r8d1797Ids } from '../shared/social/npcR8d1797'

describe('NPC 恒心品', () => {
  it('每人都有恒心品记录', () => {
    for (const key of Object.keys(R8D1797)) {
      const v = r8d1797Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1797Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1797)[0]
    const v = r8d1797Of(key)!
    v.text = '污染'
    expect(r8d1797Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1797Of(bad)).toBeNull()
      expect(r8d1797Line(bad)).toBe('')
      expect(r8d1797Level(bad)).toBe(0)
      expect(isR8D1797(bad)).toBe(false)
    }
  })

  it('r8d1797Ids 与表键一致', () => {
    expect(r8d1797Ids()).toEqual(Object.keys(R8D1797))
  })

  it('r8d1797Level / isR8D1797 一致', () => {
    for (const key of Object.keys(R8D1797)) expect(r8d1797Level(key)).toBe(r8d1797Of(key)!.level)
    const hit = Object.keys(R8D1797).find((k) => r8d1797Level(k) >= 2)!
    expect(isR8D1797(hit)).toBe(true)
    expect(isR8D1797('nope')).toBe(false)
  })

  it('r8d1797Line 含文字', () => {
    const key = Object.keys(R8D1797)[0]
    expect(r8d1797Line(key)).toContain(r8d1797Of(key)!.text)
  })
})
