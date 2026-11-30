import { describe, it, expect } from 'vitest'
import { R8D1663, r8d1663Of, r8d1663Line, r8d1663Level, isR8D1663, r8d1663Ids } from '../shared/social/npcR8d1663'

describe('NPC 风趣识', () => {
  it('每人都有风趣识记录', () => {
    for (const key of Object.keys(R8D1663)) {
      const v = r8d1663Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1663Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1663)[0]
    const v = r8d1663Of(key)!
    v.text = '污染'
    expect(r8d1663Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1663Of(bad)).toBeNull()
      expect(r8d1663Line(bad)).toBe('')
      expect(r8d1663Level(bad)).toBe(0)
      expect(isR8D1663(bad)).toBe(false)
    }
  })

  it('r8d1663Ids 与表键一致', () => {
    expect(r8d1663Ids()).toEqual(Object.keys(R8D1663))
  })

  it('r8d1663Level / isR8D1663 一致', () => {
    for (const key of Object.keys(R8D1663)) expect(r8d1663Level(key)).toBe(r8d1663Of(key)!.level)
    const hit = Object.keys(R8D1663).find((k) => r8d1663Level(k) >= 3)!
    expect(isR8D1663(hit)).toBe(true)
    expect(isR8D1663('nope')).toBe(false)
  })

  it('r8d1663Line 含文字', () => {
    const key = Object.keys(R8D1663)[0]
    expect(r8d1663Line(key)).toContain(r8d1663Of(key)!.text)
  })
})
