import { describe, it, expect } from 'vitest'
import { R8D1905, r8d1905Of, r8d1905Line, r8d1905Level, isR8D1905, r8d1905Ids } from '../shared/social/npcR8d1905'

describe('NPC 敏锐怀', () => {
  it('每人都有敏锐怀记录', () => {
    for (const key of Object.keys(R8D1905)) {
      const v = r8d1905Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1905Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1905)[0]
    const v = r8d1905Of(key)!
    v.text = '污染'
    expect(r8d1905Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1905Of(bad)).toBeNull()
      expect(r8d1905Line(bad)).toBe('')
      expect(r8d1905Level(bad)).toBe(0)
      expect(isR8D1905(bad)).toBe(false)
    }
  })

  it('r8d1905Ids 与表键一致', () => {
    expect(r8d1905Ids()).toEqual(Object.keys(R8D1905))
  })

  it('r8d1905Level / isR8D1905 一致', () => {
    for (const key of Object.keys(R8D1905)) expect(r8d1905Level(key)).toBe(r8d1905Of(key)!.level)
    const hit = Object.keys(R8D1905).find((k) => r8d1905Level(k) >= 5)!
    expect(isR8D1905(hit)).toBe(true)
    expect(isR8D1905('nope')).toBe(false)
  })

  it('r8d1905Line 含文字', () => {
    const key = Object.keys(R8D1905)[0]
    expect(r8d1905Line(key)).toContain(r8d1905Of(key)!.text)
  })
})
