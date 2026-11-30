import { describe, it, expect } from 'vitest'
import { R8D1928, r8d1928Of, r8d1928Line, r8d1928Level, isR8D1928, r8d1928Ids } from '../shared/social/npcR8d1928'

describe('NPC 老实怀', () => {
  it('每人都有老实怀记录', () => {
    for (const key of Object.keys(R8D1928)) {
      const v = r8d1928Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1928Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1928)[0]
    const v = r8d1928Of(key)!
    v.text = '污染'
    expect(r8d1928Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1928Of(bad)).toBeNull()
      expect(r8d1928Line(bad)).toBe('')
      expect(r8d1928Level(bad)).toBe(0)
      expect(isR8D1928(bad)).toBe(false)
    }
  })

  it('r8d1928Ids 与表键一致', () => {
    expect(r8d1928Ids()).toEqual(Object.keys(R8D1928))
  })

  it('r8d1928Level / isR8D1928 一致', () => {
    for (const key of Object.keys(R8D1928)) expect(r8d1928Level(key)).toBe(r8d1928Of(key)!.level)
    const hit = Object.keys(R8D1928).find((k) => r8d1928Level(k) >= 3)!
    expect(isR8D1928(hit)).toBe(true)
    expect(isR8D1928('nope')).toBe(false)
  })

  it('r8d1928Line 含文字', () => {
    const key = Object.keys(R8D1928)[0]
    expect(r8d1928Line(key)).toContain(r8d1928Of(key)!.text)
  })
})
