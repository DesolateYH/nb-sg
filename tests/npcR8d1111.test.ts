import { describe, it, expect } from 'vitest'
import { R8D1111, r8d1111Of, r8d1111Line, r8d1111Level, isR8D1111, r8d1111Ids } from '../shared/social/npcR8d1111'

describe('NPC 从容情', () => {
  it('每人都有从容情记录', () => {
    for (const key of Object.keys(R8D1111)) {
      const v = r8d1111Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1111Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1111)[0]
    const v = r8d1111Of(key)!
    v.text = '污染'
    expect(r8d1111Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1111Of(bad)).toBeNull()
      expect(r8d1111Line(bad)).toBe('')
      expect(r8d1111Level(bad)).toBe(0)
      expect(isR8D1111(bad)).toBe(false)
    }
  })

  it('r8d1111Ids 与表键一致', () => {
    expect(r8d1111Ids()).toEqual(Object.keys(R8D1111))
  })

  it('r8d1111Level / isR8D1111 一致', () => {
    for (const key of Object.keys(R8D1111)) expect(r8d1111Level(key)).toBe(r8d1111Of(key)!.level)
    const hit = Object.keys(R8D1111).find((k) => r8d1111Level(k) >= 1)!
    expect(isR8D1111(hit)).toBe(true)
    expect(isR8D1111('nope')).toBe(false)
  })

  it('r8d1111Line 含文字', () => {
    const key = Object.keys(R8D1111)[0]
    expect(r8d1111Line(key)).toContain(r8d1111Of(key)!.text)
  })
})
