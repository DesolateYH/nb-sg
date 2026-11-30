import { describe, it, expect } from 'vitest'
import { R8D1965, r8d1965Of, r8d1965Line, r8d1965Level, isR8D1965, r8d1965Ids } from '../shared/social/npcR8d1965'

describe('NPC 自信怀', () => {
  it('每人都有自信怀记录', () => {
    for (const key of Object.keys(R8D1965)) {
      const v = r8d1965Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1965Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1965)[0]
    const v = r8d1965Of(key)!
    v.text = '污染'
    expect(r8d1965Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1965Of(bad)).toBeNull()
      expect(r8d1965Line(bad)).toBe('')
      expect(r8d1965Level(bad)).toBe(0)
      expect(isR8D1965(bad)).toBe(false)
    }
  })

  it('r8d1965Ids 与表键一致', () => {
    expect(r8d1965Ids()).toEqual(Object.keys(R8D1965))
  })

  it('r8d1965Level / isR8D1965 一致', () => {
    for (const key of Object.keys(R8D1965)) expect(r8d1965Level(key)).toBe(r8d1965Of(key)!.level)
    const hit = Object.keys(R8D1965).find((k) => r8d1965Level(k) >= 5)!
    expect(isR8D1965(hit)).toBe(true)
    expect(isR8D1965('nope')).toBe(false)
  })

  it('r8d1965Line 含文字', () => {
    const key = Object.keys(R8D1965)[0]
    expect(r8d1965Line(key)).toContain(r8d1965Of(key)!.text)
  })
})
