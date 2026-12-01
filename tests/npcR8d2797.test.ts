import { describe, it, expect } from 'vitest'
import { R8D2797, r8d2797Of, r8d2797Line, r8d2797Level, isR8D2797, r8d2797Ids } from '../shared/social/npcR8d2797'

describe('NPC 恒心朗', () => {
  it('每人都有恒心朗记录', () => {
    for (const key of Object.keys(R8D2797)) {
      const v = r8d2797Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2797Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2797)[0]
    const v = r8d2797Of(key)!
    v.text = '污染'
    expect(r8d2797Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2797Of(bad)).toBeNull()
      expect(r8d2797Line(bad)).toBe('')
      expect(r8d2797Level(bad)).toBe(0)
      expect(isR8D2797(bad)).toBe(false)
    }
  })

  it('r8d2797Ids 与表键一致', () => {
    expect(r8d2797Ids()).toEqual(Object.keys(R8D2797))
  })

  it('r8d2797Level / isR8D2797 一致', () => {
    for (const key of Object.keys(R8D2797)) expect(r8d2797Level(key)).toBe(r8d2797Of(key)!.level)
    const hit = Object.keys(R8D2797).find((k) => r8d2797Level(k) >= 2)!
    expect(isR8D2797(hit)).toBe(true)
    expect(isR8D2797('nope')).toBe(false)
  })

  it('r8d2797Line 含文字', () => {
    const key = Object.keys(R8D2797)[0]
    expect(r8d2797Line(key)).toContain(r8d2797Of(key)!.text)
  })
})
