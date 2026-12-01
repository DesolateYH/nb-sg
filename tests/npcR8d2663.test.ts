import { describe, it, expect } from 'vitest'
import { R8D2663, r8d2663Of, r8d2663Line, r8d2663Level, isR8D2663, r8d2663Ids } from '../shared/social/npcR8d2663'

describe('NPC 风趣韧', () => {
  it('每人都有风趣韧记录', () => {
    for (const key of Object.keys(R8D2663)) {
      const v = r8d2663Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2663Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2663)[0]
    const v = r8d2663Of(key)!
    v.text = '污染'
    expect(r8d2663Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2663Of(bad)).toBeNull()
      expect(r8d2663Line(bad)).toBe('')
      expect(r8d2663Level(bad)).toBe(0)
      expect(isR8D2663(bad)).toBe(false)
    }
  })

  it('r8d2663Ids 与表键一致', () => {
    expect(r8d2663Ids()).toEqual(Object.keys(R8D2663))
  })

  it('r8d2663Level / isR8D2663 一致', () => {
    for (const key of Object.keys(R8D2663)) expect(r8d2663Level(key)).toBe(r8d2663Of(key)!.level)
    const hit = Object.keys(R8D2663).find((k) => r8d2663Level(k) >= 3)!
    expect(isR8D2663(hit)).toBe(true)
    expect(isR8D2663('nope')).toBe(false)
  })

  it('r8d2663Line 含文字', () => {
    const key = Object.keys(R8D2663)[0]
    expect(r8d2663Line(key)).toContain(r8d2663Of(key)!.text)
  })
})
