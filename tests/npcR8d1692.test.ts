import { describe, it, expect } from 'vitest'
import { R8D1692, r8d1692Of, r8d1692Line, r8d1692Level, isR8D1692, r8d1692Ids } from '../shared/social/npcR8d1692'

describe('NPC 担当识', () => {
  it('每人都有担当识记录', () => {
    for (const key of Object.keys(R8D1692)) {
      const v = r8d1692Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1692Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1692)[0]
    const v = r8d1692Of(key)!
    v.text = '污染'
    expect(r8d1692Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1692Of(bad)).toBeNull()
      expect(r8d1692Line(bad)).toBe('')
      expect(r8d1692Level(bad)).toBe(0)
      expect(isR8D1692(bad)).toBe(false)
    }
  })

  it('r8d1692Ids 与表键一致', () => {
    expect(r8d1692Ids()).toEqual(Object.keys(R8D1692))
  })

  it('r8d1692Level / isR8D1692 一致', () => {
    for (const key of Object.keys(R8D1692)) expect(r8d1692Level(key)).toBe(r8d1692Of(key)!.level)
    const hit = Object.keys(R8D1692).find((k) => r8d1692Level(k) >= 2)!
    expect(isR8D1692(hit)).toBe(true)
    expect(isR8D1692('nope')).toBe(false)
  })

  it('r8d1692Line 含文字', () => {
    const key = Object.keys(R8D1692)[0]
    expect(r8d1692Line(key)).toContain(r8d1692Of(key)!.text)
  })
})
