import { describe, it, expect } from 'vitest'
import { R8D1087, r8d1087Of, r8d1087Line, r8d1087Level, isR8D1087, r8d1087Ids } from '../shared/social/npcR8d1087'

describe('NPC 廉洁志', () => {
  it('每人都有廉洁志记录', () => {
    for (const key of Object.keys(R8D1087)) {
      const v = r8d1087Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1087Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1087)[0]
    const v = r8d1087Of(key)!
    v.text = '污染'
    expect(r8d1087Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1087Of(bad)).toBeNull()
      expect(r8d1087Line(bad)).toBe('')
      expect(r8d1087Level(bad)).toBe(0)
      expect(isR8D1087(bad)).toBe(false)
    }
  })

  it('r8d1087Ids 与表键一致', () => {
    expect(r8d1087Ids()).toEqual(Object.keys(R8D1087))
  })

  it('r8d1087Level / isR8D1087 一致', () => {
    for (const key of Object.keys(R8D1087)) expect(r8d1087Level(key)).toBe(r8d1087Of(key)!.level)
    const hit = Object.keys(R8D1087).find((k) => r8d1087Level(k) >= 2)!
    expect(isR8D1087(hit)).toBe(true)
    expect(isR8D1087('nope')).toBe(false)
  })

  it('r8d1087Line 含文字', () => {
    const key = Object.keys(R8D1087)[0]
    expect(r8d1087Line(key)).toContain(r8d1087Of(key)!.text)
  })
})
