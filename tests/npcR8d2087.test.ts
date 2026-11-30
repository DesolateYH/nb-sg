import { describe, it, expect } from 'vitest'
import { R8D2087, r8d2087Of, r8d2087Line, r8d2087Level, isR8D2087, r8d2087Ids } from '../shared/social/npcR8d2087'

describe('NPC 廉洁风', () => {
  it('每人都有廉洁风记录', () => {
    for (const key of Object.keys(R8D2087)) {
      const v = r8d2087Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2087Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2087)[0]
    const v = r8d2087Of(key)!
    v.text = '污染'
    expect(r8d2087Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2087Of(bad)).toBeNull()
      expect(r8d2087Line(bad)).toBe('')
      expect(r8d2087Level(bad)).toBe(0)
      expect(isR8D2087(bad)).toBe(false)
    }
  })

  it('r8d2087Ids 与表键一致', () => {
    expect(r8d2087Ids()).toEqual(Object.keys(R8D2087))
  })

  it('r8d2087Level / isR8D2087 一致', () => {
    for (const key of Object.keys(R8D2087)) expect(r8d2087Level(key)).toBe(r8d2087Of(key)!.level)
    const hit = Object.keys(R8D2087).find((k) => r8d2087Level(k) >= 2)!
    expect(isR8D2087(hit)).toBe(true)
    expect(isR8D2087('nope')).toBe(false)
  })

  it('r8d2087Line 含文字', () => {
    const key = Object.keys(R8D2087)[0]
    expect(r8d2087Line(key)).toContain(r8d2087Of(key)!.text)
  })
})
