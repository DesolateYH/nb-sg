import { describe, it, expect } from 'vitest'
import { R8D1567, r8d1567Of, r8d1567Line, r8d1567Level, isR8D1567, r8d1567Ids } from '../shared/social/npcR8d1567'

describe('NPC 自立见', () => {
  it('每人都有自立见记录', () => {
    for (const key of Object.keys(R8D1567)) {
      const v = r8d1567Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1567Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1567)[0]
    const v = r8d1567Of(key)!
    v.text = '污染'
    expect(r8d1567Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1567Of(bad)).toBeNull()
      expect(r8d1567Line(bad)).toBe('')
      expect(r8d1567Level(bad)).toBe(0)
      expect(isR8D1567(bad)).toBe(false)
    }
  })

  it('r8d1567Ids 与表键一致', () => {
    expect(r8d1567Ids()).toEqual(Object.keys(R8D1567))
  })

  it('r8d1567Level / isR8D1567 一致', () => {
    for (const key of Object.keys(R8D1567)) expect(r8d1567Level(key)).toBe(r8d1567Of(key)!.level)
    const hit = Object.keys(R8D1567).find((k) => r8d1567Level(k) >= 2)!
    expect(isR8D1567(hit)).toBe(true)
    expect(isR8D1567('nope')).toBe(false)
  })

  it('r8d1567Line 含文字', () => {
    const key = Object.keys(R8D1567)[0]
    expect(r8d1567Line(key)).toContain(r8d1567Of(key)!.text)
  })
})
