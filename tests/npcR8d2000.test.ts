import { describe, it, expect } from 'vitest'
import { R8D2000, r8d2000Of, r8d2000Line, r8d2000Level, isR8D2000, r8d2000Ids } from '../shared/social/npcR8d2000'

describe('NPC 灵巧怀', () => {
  it('每人都有灵巧怀记录', () => {
    for (const key of Object.keys(R8D2000)) {
      const v = r8d2000Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2000Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2000)[0]
    const v = r8d2000Of(key)!
    v.text = '污染'
    expect(r8d2000Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2000Of(bad)).toBeNull()
      expect(r8d2000Line(bad)).toBe('')
      expect(r8d2000Level(bad)).toBe(0)
      expect(isR8D2000(bad)).toBe(false)
    }
  })

  it('r8d2000Ids 与表键一致', () => {
    expect(r8d2000Ids()).toEqual(Object.keys(R8D2000))
  })

  it('r8d2000Level / isR8D2000 一致', () => {
    for (const key of Object.keys(R8D2000)) expect(r8d2000Level(key)).toBe(r8d2000Of(key)!.level)
    const hit = Object.keys(R8D2000).find((k) => r8d2000Level(k) >= 5)!
    expect(isR8D2000(hit)).toBe(true)
    expect(isR8D2000('nope')).toBe(false)
  })

  it('r8d2000Line 含文字', () => {
    const key = Object.keys(R8D2000)[0]
    expect(r8d2000Line(key)).toContain(r8d2000Of(key)!.text)
  })
})
