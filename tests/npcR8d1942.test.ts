import { describe, it, expect } from 'vitest'
import { R8D1942, r8d1942Of, r8d1942Line, r8d1942Level, isR8D1942, r8d1942Ids } from '../shared/social/npcR8d1942'

describe('NPC 虚心怀', () => {
  it('每人都有虚心怀记录', () => {
    for (const key of Object.keys(R8D1942)) {
      const v = r8d1942Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1942Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1942)[0]
    const v = r8d1942Of(key)!
    v.text = '污染'
    expect(r8d1942Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1942Of(bad)).toBeNull()
      expect(r8d1942Line(bad)).toBe('')
      expect(r8d1942Level(bad)).toBe(0)
      expect(isR8D1942(bad)).toBe(false)
    }
  })

  it('r8d1942Ids 与表键一致', () => {
    expect(r8d1942Ids()).toEqual(Object.keys(R8D1942))
  })

  it('r8d1942Level / isR8D1942 一致', () => {
    for (const key of Object.keys(R8D1942)) expect(r8d1942Level(key)).toBe(r8d1942Of(key)!.level)
    const hit = Object.keys(R8D1942).find((k) => r8d1942Level(k) >= 2)!
    expect(isR8D1942(hit)).toBe(true)
    expect(isR8D1942('nope')).toBe(false)
  })

  it('r8d1942Line 含文字', () => {
    const key = Object.keys(R8D1942)[0]
    expect(r8d1942Line(key)).toContain(r8d1942Of(key)!.text)
  })
})
