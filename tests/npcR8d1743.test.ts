import { describe, it, expect } from 'vitest'
import { R8D1743, r8d1743Of, r8d1743Line, r8d1743Level, isR8D1743, r8d1743Ids } from '../shared/social/npcR8d1743'

describe('NPC 谨慎品', () => {
  it('每人都有谨慎品记录', () => {
    for (const key of Object.keys(R8D1743)) {
      const v = r8d1743Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1743Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1743)[0]
    const v = r8d1743Of(key)!
    v.text = '污染'
    expect(r8d1743Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1743Of(bad)).toBeNull()
      expect(r8d1743Line(bad)).toBe('')
      expect(r8d1743Level(bad)).toBe(0)
      expect(isR8D1743(bad)).toBe(false)
    }
  })

  it('r8d1743Ids 与表键一致', () => {
    expect(r8d1743Ids()).toEqual(Object.keys(R8D1743))
  })

  it('r8d1743Level / isR8D1743 一致', () => {
    for (const key of Object.keys(R8D1743)) expect(r8d1743Level(key)).toBe(r8d1743Of(key)!.level)
    const hit = Object.keys(R8D1743).find((k) => r8d1743Level(k) >= 3)!
    expect(isR8D1743(hit)).toBe(true)
    expect(isR8D1743('nope')).toBe(false)
  })

  it('r8d1743Line 含文字', () => {
    const key = Object.keys(R8D1743)[0]
    expect(r8d1743Line(key)).toContain(r8d1743Of(key)!.text)
  })
})
