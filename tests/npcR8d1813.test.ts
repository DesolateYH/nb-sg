import { describe, it, expect } from 'vitest'
import { R8D1813, r8d1813Of, r8d1813Line, r8d1813Level, isR8D1813, r8d1813Ids } from '../shared/social/npcR8d1813'

describe('NPC 果断格', () => {
  it('每人都有果断格记录', () => {
    for (const key of Object.keys(R8D1813)) {
      const v = r8d1813Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1813Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1813)[0]
    const v = r8d1813Of(key)!
    v.text = '污染'
    expect(r8d1813Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1813Of(bad)).toBeNull()
      expect(r8d1813Line(bad)).toBe('')
      expect(r8d1813Level(bad)).toBe(0)
      expect(isR8D1813(bad)).toBe(false)
    }
  })

  it('r8d1813Ids 与表键一致', () => {
    expect(r8d1813Ids()).toEqual(Object.keys(R8D1813))
  })

  it('r8d1813Level / isR8D1813 一致', () => {
    for (const key of Object.keys(R8D1813)) expect(r8d1813Level(key)).toBe(r8d1813Of(key)!.level)
    const hit = Object.keys(R8D1813).find((k) => r8d1813Level(k) >= 3)!
    expect(isR8D1813(hit)).toBe(true)
    expect(isR8D1813('nope')).toBe(false)
  })

  it('r8d1813Line 含文字', () => {
    const key = Object.keys(R8D1813)[0]
    expect(r8d1813Line(key)).toContain(r8d1813Of(key)!.text)
  })
})
