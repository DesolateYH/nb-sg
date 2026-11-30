import { describe, it, expect } from 'vitest'
import { R8D1770, r8d1770Of, r8d1770Line, r8d1770Level, isR8D1770, r8d1770Ids } from '../shared/social/npcR8d1770'

describe('NPC 无畏品', () => {
  it('每人都有无畏品记录', () => {
    for (const key of Object.keys(R8D1770)) {
      const v = r8d1770Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1770Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1770)[0]
    const v = r8d1770Of(key)!
    v.text = '污染'
    expect(r8d1770Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1770Of(bad)).toBeNull()
      expect(r8d1770Line(bad)).toBe('')
      expect(r8d1770Level(bad)).toBe(0)
      expect(isR8D1770(bad)).toBe(false)
    }
  })

  it('r8d1770Ids 与表键一致', () => {
    expect(r8d1770Ids()).toEqual(Object.keys(R8D1770))
  })

  it('r8d1770Level / isR8D1770 一致', () => {
    for (const key of Object.keys(R8D1770)) expect(r8d1770Level(key)).toBe(r8d1770Of(key)!.level)
    const hit = Object.keys(R8D1770).find((k) => r8d1770Level(k) >= 5)!
    expect(isR8D1770(hit)).toBe(true)
    expect(isR8D1770('nope')).toBe(false)
  })

  it('r8d1770Line 含文字', () => {
    const key = Object.keys(R8D1770)[0]
    expect(r8d1770Line(key)).toContain(r8d1770Of(key)!.text)
  })
})
