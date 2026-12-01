import { describe, it, expect } from 'vitest'
import { R8D2971, r8d2971Of, r8d2971Line, r8d2971Level, isR8D2971, r8d2971Ids } from '../shared/social/npcR8d2971'

describe('NPC 大胆穆', () => {
  it('每人都有大胆穆记录', () => {
    for (const key of Object.keys(R8D2971)) {
      const v = r8d2971Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2971Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2971)[0]
    const v = r8d2971Of(key)!
    v.text = '污染'
    expect(r8d2971Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2971Of(bad)).toBeNull()
      expect(r8d2971Line(bad)).toBe('')
      expect(r8d2971Level(bad)).toBe(0)
      expect(isR8D2971(bad)).toBe(false)
    }
  })

  it('r8d2971Ids 与表键一致', () => {
    expect(r8d2971Ids()).toEqual(Object.keys(R8D2971))
  })

  it('r8d2971Level / isR8D2971 一致', () => {
    for (const key of Object.keys(R8D2971)) expect(r8d2971Level(key)).toBe(r8d2971Of(key)!.level)
    const hit = Object.keys(R8D2971).find((k) => r8d2971Level(k) >= 1)!
    expect(isR8D2971(hit)).toBe(true)
    expect(isR8D2971('nope')).toBe(false)
  })

  it('r8d2971Line 含文字', () => {
    const key = Object.keys(R8D2971)[0]
    expect(r8d2971Line(key)).toContain(r8d2971Of(key)!.text)
  })
})
