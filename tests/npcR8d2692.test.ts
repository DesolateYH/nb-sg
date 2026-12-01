import { describe, it, expect } from 'vitest'
import { R8D2692, r8d2692Of, r8d2692Line, r8d2692Level, isR8D2692, r8d2692Ids } from '../shared/social/npcR8d2692'

describe('NPC 担当韧', () => {
  it('每人都有担当韧记录', () => {
    for (const key of Object.keys(R8D2692)) {
      const v = r8d2692Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2692Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2692)[0]
    const v = r8d2692Of(key)!
    v.text = '污染'
    expect(r8d2692Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2692Of(bad)).toBeNull()
      expect(r8d2692Line(bad)).toBe('')
      expect(r8d2692Level(bad)).toBe(0)
      expect(isR8D2692(bad)).toBe(false)
    }
  })

  it('r8d2692Ids 与表键一致', () => {
    expect(r8d2692Ids()).toEqual(Object.keys(R8D2692))
  })

  it('r8d2692Level / isR8D2692 一致', () => {
    for (const key of Object.keys(R8D2692)) expect(r8d2692Level(key)).toBe(r8d2692Of(key)!.level)
    const hit = Object.keys(R8D2692).find((k) => r8d2692Level(k) >= 2)!
    expect(isR8D2692(hit)).toBe(true)
    expect(isR8D2692('nope')).toBe(false)
  })

  it('r8d2692Line 含文字', () => {
    const key = Object.keys(R8D2692)[0]
    expect(r8d2692Line(key)).toContain(r8d2692Of(key)!.text)
  })
})
