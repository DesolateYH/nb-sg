import { describe, it, expect } from 'vitest'
import { R8D0743, r8d0743Of, r8d0743Line, r8d0743Level, isR8D0743, r8d0743Ids } from '../shared/social/npcR8d0743'

describe('NPC 谨慎骨', () => {
  it('每人都有谨慎骨记录', () => {
    for (const key of Object.keys(R8D0743)) {
      const v = r8d0743Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0743Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0743)[0]
    const v = r8d0743Of(key)!
    v.text = '污染'
    expect(r8d0743Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0743Of(bad)).toBeNull()
      expect(r8d0743Line(bad)).toBe('')
      expect(r8d0743Level(bad)).toBe(0)
      expect(isR8D0743(bad)).toBe(false)
    }
  })

  it('r8d0743Ids 与表键一致', () => {
    expect(r8d0743Ids()).toEqual(Object.keys(R8D0743))
  })

  it('r8d0743Level / isR8D0743 一致', () => {
    for (const key of Object.keys(R8D0743)) expect(r8d0743Level(key)).toBe(r8d0743Of(key)!.level)
    const hit = Object.keys(R8D0743).find((k) => r8d0743Level(k) >= 3)!
    expect(isR8D0743(hit)).toBe(true)
    expect(isR8D0743('nope')).toBe(false)
  })

  it('r8d0743Line 含文字', () => {
    const key = Object.keys(R8D0743)[0]
    expect(r8d0743Line(key)).toContain(r8d0743Of(key)!.text)
  })
})
