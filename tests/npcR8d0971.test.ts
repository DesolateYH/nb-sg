import { describe, it, expect } from 'vitest'
import { R8D0971, r8d0971Of, r8d0971Line, r8d0971Level, isR8D0971, r8d0971Ids } from '../shared/social/npcR8d0971'

describe('NPC 大胆锋', () => {
  it('每人都有大胆锋记录', () => {
    for (const key of Object.keys(R8D0971)) {
      const v = r8d0971Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0971Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0971)[0]
    const v = r8d0971Of(key)!
    v.text = '污染'
    expect(r8d0971Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0971Of(bad)).toBeNull()
      expect(r8d0971Line(bad)).toBe('')
      expect(r8d0971Level(bad)).toBe(0)
      expect(isR8D0971(bad)).toBe(false)
    }
  })

  it('r8d0971Ids 与表键一致', () => {
    expect(r8d0971Ids()).toEqual(Object.keys(R8D0971))
  })

  it('r8d0971Level / isR8D0971 一致', () => {
    for (const key of Object.keys(R8D0971)) expect(r8d0971Level(key)).toBe(r8d0971Of(key)!.level)
    const hit = Object.keys(R8D0971).find((k) => r8d0971Level(k) >= 1)!
    expect(isR8D0971(hit)).toBe(true)
    expect(isR8D0971('nope')).toBe(false)
  })

  it('r8d0971Line 含文字', () => {
    const key = Object.keys(R8D0971)[0]
    expect(r8d0971Line(key)).toContain(r8d0971Of(key)!.text)
  })
})
