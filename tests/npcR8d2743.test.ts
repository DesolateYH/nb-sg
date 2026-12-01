import { describe, it, expect } from 'vitest'
import { R8D2743, r8d2743Of, r8d2743Line, r8d2743Level, isR8D2743, r8d2743Ids } from '../shared/social/npcR8d2743'

describe('NPC 谨慎朗', () => {
  it('每人都有谨慎朗记录', () => {
    for (const key of Object.keys(R8D2743)) {
      const v = r8d2743Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2743Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2743)[0]
    const v = r8d2743Of(key)!
    v.text = '污染'
    expect(r8d2743Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2743Of(bad)).toBeNull()
      expect(r8d2743Line(bad)).toBe('')
      expect(r8d2743Level(bad)).toBe(0)
      expect(isR8D2743(bad)).toBe(false)
    }
  })

  it('r8d2743Ids 与表键一致', () => {
    expect(r8d2743Ids()).toEqual(Object.keys(R8D2743))
  })

  it('r8d2743Level / isR8D2743 一致', () => {
    for (const key of Object.keys(R8D2743)) expect(r8d2743Level(key)).toBe(r8d2743Of(key)!.level)
    const hit = Object.keys(R8D2743).find((k) => r8d2743Level(k) >= 3)!
    expect(isR8D2743(hit)).toBe(true)
    expect(isR8D2743('nope')).toBe(false)
  })

  it('r8d2743Line 含文字', () => {
    const key = Object.keys(R8D2743)[0]
    expect(r8d2743Line(key)).toContain(r8d2743Of(key)!.text)
  })
})
