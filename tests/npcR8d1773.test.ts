import { describe, it, expect } from 'vitest'
import { R8D1773, r8d1773Of, r8d1773Line, r8d1773Level, isR8D1773, r8d1773Ids } from '../shared/social/npcR8d1773'

describe('NPC 豪迈品', () => {
  it('每人都有豪迈品记录', () => {
    for (const key of Object.keys(R8D1773)) {
      const v = r8d1773Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1773Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1773)[0]
    const v = r8d1773Of(key)!
    v.text = '污染'
    expect(r8d1773Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1773Of(bad)).toBeNull()
      expect(r8d1773Line(bad)).toBe('')
      expect(r8d1773Level(bad)).toBe(0)
      expect(isR8D1773(bad)).toBe(false)
    }
  })

  it('r8d1773Ids 与表键一致', () => {
    expect(r8d1773Ids()).toEqual(Object.keys(R8D1773))
  })

  it('r8d1773Level / isR8D1773 一致', () => {
    for (const key of Object.keys(R8D1773)) expect(r8d1773Level(key)).toBe(r8d1773Of(key)!.level)
    const hit = Object.keys(R8D1773).find((k) => r8d1773Level(k) >= 3)!
    expect(isR8D1773(hit)).toBe(true)
    expect(isR8D1773('nope')).toBe(false)
  })

  it('r8d1773Line 含文字', () => {
    const key = Object.keys(R8D1773)[0]
    expect(r8d1773Line(key)).toContain(r8d1773Of(key)!.text)
  })
})
