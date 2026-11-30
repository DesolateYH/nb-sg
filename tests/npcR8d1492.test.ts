import { describe, it, expect } from 'vitest'
import { R8D1492, r8d1492Of, r8d1492Line, r8d1492Level, isR8D1492, r8d1492Ids } from '../shared/social/npcR8d1492'

describe('NPC 担当思', () => {
  it('每人都有担当思记录', () => {
    for (const key of Object.keys(R8D1492)) {
      const v = r8d1492Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1492Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1492)[0]
    const v = r8d1492Of(key)!
    v.text = '污染'
    expect(r8d1492Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1492Of(bad)).toBeNull()
      expect(r8d1492Line(bad)).toBe('')
      expect(r8d1492Level(bad)).toBe(0)
      expect(isR8D1492(bad)).toBe(false)
    }
  })

  it('r8d1492Ids 与表键一致', () => {
    expect(r8d1492Ids()).toEqual(Object.keys(R8D1492))
  })

  it('r8d1492Level / isR8D1492 一致', () => {
    for (const key of Object.keys(R8D1492)) expect(r8d1492Level(key)).toBe(r8d1492Of(key)!.level)
    const hit = Object.keys(R8D1492).find((k) => r8d1492Level(k) >= 2)!
    expect(isR8D1492(hit)).toBe(true)
    expect(isR8D1492('nope')).toBe(false)
  })

  it('r8d1492Line 含文字', () => {
    const key = Object.keys(R8D1492)[0]
    expect(r8d1492Line(key)).toContain(r8d1492Of(key)!.text)
  })
})
