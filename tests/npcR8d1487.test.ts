import { describe, it, expect } from 'vitest'
import { R8D1487, r8d1487Of, r8d1487Line, r8d1487Level, isR8D1487, r8d1487Ids } from '../shared/social/npcR8d1487'

describe('NPC 廉洁思', () => {
  it('每人都有廉洁思记录', () => {
    for (const key of Object.keys(R8D1487)) {
      const v = r8d1487Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1487Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1487)[0]
    const v = r8d1487Of(key)!
    v.text = '污染'
    expect(r8d1487Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1487Of(bad)).toBeNull()
      expect(r8d1487Line(bad)).toBe('')
      expect(r8d1487Level(bad)).toBe(0)
      expect(isR8D1487(bad)).toBe(false)
    }
  })

  it('r8d1487Ids 与表键一致', () => {
    expect(r8d1487Ids()).toEqual(Object.keys(R8D1487))
  })

  it('r8d1487Level / isR8D1487 一致', () => {
    for (const key of Object.keys(R8D1487)) expect(r8d1487Level(key)).toBe(r8d1487Of(key)!.level)
    const hit = Object.keys(R8D1487).find((k) => r8d1487Level(k) >= 2)!
    expect(isR8D1487(hit)).toBe(true)
    expect(isR8D1487('nope')).toBe(false)
  })

  it('r8d1487Line 含文字', () => {
    const key = Object.keys(R8D1487)[0]
    expect(r8d1487Line(key)).toContain(r8d1487Of(key)!.text)
  })
})
