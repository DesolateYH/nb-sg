import { describe, it, expect } from 'vitest'
import { R8D1916, r8d1916Of, r8d1916Line, r8d1916Level, isR8D1916, r8d1916Ids } from '../shared/social/npcR8d1916'

describe('NPC 倔强怀', () => {
  it('每人都有倔强怀记录', () => {
    for (const key of Object.keys(R8D1916)) {
      const v = r8d1916Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1916Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1916)[0]
    const v = r8d1916Of(key)!
    v.text = '污染'
    expect(r8d1916Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1916Of(bad)).toBeNull()
      expect(r8d1916Line(bad)).toBe('')
      expect(r8d1916Level(bad)).toBe(0)
      expect(isR8D1916(bad)).toBe(false)
    }
  })

  it('r8d1916Ids 与表键一致', () => {
    expect(r8d1916Ids()).toEqual(Object.keys(R8D1916))
  })

  it('r8d1916Level / isR8D1916 一致', () => {
    for (const key of Object.keys(R8D1916)) expect(r8d1916Level(key)).toBe(r8d1916Of(key)!.level)
    const hit = Object.keys(R8D1916).find((k) => r8d1916Level(k) >= 1)!
    expect(isR8D1916(hit)).toBe(true)
    expect(isR8D1916('nope')).toBe(false)
  })

  it('r8d1916Line 含文字', () => {
    const key = Object.keys(R8D1916)[0]
    expect(r8d1916Line(key)).toContain(r8d1916Of(key)!.text)
  })
})
