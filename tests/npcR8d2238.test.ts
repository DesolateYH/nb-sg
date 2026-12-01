import { describe, it, expect } from 'vitest'
import { R8D2238, r8d2238Of, r8d2238Line, r8d2238Level, isR8D2238, r8d2238Ids } from '../shared/social/npcR8d2238'

describe('NPC 和善态', () => {
  it('每人都有和善态记录', () => {
    for (const key of Object.keys(R8D2238)) {
      const v = r8d2238Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2238Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2238)[0]
    const v = r8d2238Of(key)!
    v.text = '污染'
    expect(r8d2238Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2238Of(bad)).toBeNull()
      expect(r8d2238Line(bad)).toBe('')
      expect(r8d2238Level(bad)).toBe(0)
      expect(isR8D2238(bad)).toBe(false)
    }
  })

  it('r8d2238Ids 与表键一致', () => {
    expect(r8d2238Ids()).toEqual(Object.keys(R8D2238))
  })

  it('r8d2238Level / isR8D2238 一致', () => {
    for (const key of Object.keys(R8D2238)) expect(r8d2238Level(key)).toBe(r8d2238Of(key)!.level)
    const hit = Object.keys(R8D2238).find((k) => r8d2238Level(k) >= 3)!
    expect(isR8D2238(hit)).toBe(true)
    expect(isR8D2238('nope')).toBe(false)
  })

  it('r8d2238Line 含文字', () => {
    const key = Object.keys(R8D2238)[0]
    expect(r8d2238Line(key)).toContain(r8d2238Of(key)!.text)
  })
})
