import { describe, it, expect } from 'vitest'
import { R8D0692, r8d0692Of, r8d0692Line, r8d0692Level, isR8D0692, r8d0692Ids } from '../shared/social/npcR8d0692'

describe('NPC 担当韵', () => {
  it('每人都有担当韵记录', () => {
    for (const key of Object.keys(R8D0692)) {
      const v = r8d0692Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0692Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0692)[0]
    const v = r8d0692Of(key)!
    v.text = '污染'
    expect(r8d0692Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0692Of(bad)).toBeNull()
      expect(r8d0692Line(bad)).toBe('')
      expect(r8d0692Level(bad)).toBe(0)
      expect(isR8D0692(bad)).toBe(false)
    }
  })

  it('r8d0692Ids 与表键一致', () => {
    expect(r8d0692Ids()).toEqual(Object.keys(R8D0692))
  })

  it('r8d0692Level / isR8D0692 一致', () => {
    for (const key of Object.keys(R8D0692)) expect(r8d0692Level(key)).toBe(r8d0692Of(key)!.level)
    const hit = Object.keys(R8D0692).find((k) => r8d0692Level(k) >= 2)!
    expect(isR8D0692(hit)).toBe(true)
    expect(isR8D0692('nope')).toBe(false)
  })

  it('r8d0692Line 含文字', () => {
    const key = Object.keys(R8D0692)[0]
    expect(r8d0692Line(key)).toContain(r8d0692Of(key)!.text)
  })
})
