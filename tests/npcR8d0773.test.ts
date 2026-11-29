import { describe, it, expect } from 'vitest'
import { R8D0773, r8d0773Of, r8d0773Line, r8d0773Level, isR8D0773, r8d0773Ids } from '../shared/social/npcR8d0773'

describe('NPC 豪迈骨', () => {
  it('每人都有豪迈骨记录', () => {
    for (const key of Object.keys(R8D0773)) {
      const v = r8d0773Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0773Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0773)[0]
    const v = r8d0773Of(key)!
    v.text = '污染'
    expect(r8d0773Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0773Of(bad)).toBeNull()
      expect(r8d0773Line(bad)).toBe('')
      expect(r8d0773Level(bad)).toBe(0)
      expect(isR8D0773(bad)).toBe(false)
    }
  })

  it('r8d0773Ids 与表键一致', () => {
    expect(r8d0773Ids()).toEqual(Object.keys(R8D0773))
  })

  it('r8d0773Level / isR8D0773 一致', () => {
    for (const key of Object.keys(R8D0773)) expect(r8d0773Level(key)).toBe(r8d0773Of(key)!.level)
    const hit = Object.keys(R8D0773).find((k) => r8d0773Level(k) >= 3)!
    expect(isR8D0773(hit)).toBe(true)
    expect(isR8D0773('nope')).toBe(false)
  })

  it('r8d0773Line 含文字', () => {
    const key = Object.keys(R8D0773)[0]
    expect(r8d0773Line(key)).toContain(r8d0773Of(key)!.text)
  })
})
