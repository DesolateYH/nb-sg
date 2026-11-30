import { describe, it, expect } from 'vitest'
import { R8D1767, r8d1767Of, r8d1767Line, r8d1767Level, isR8D1767, r8d1767Ids } from '../shared/social/npcR8d1767'

describe('NPC 自立品', () => {
  it('每人都有自立品记录', () => {
    for (const key of Object.keys(R8D1767)) {
      const v = r8d1767Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1767Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1767)[0]
    const v = r8d1767Of(key)!
    v.text = '污染'
    expect(r8d1767Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1767Of(bad)).toBeNull()
      expect(r8d1767Line(bad)).toBe('')
      expect(r8d1767Level(bad)).toBe(0)
      expect(isR8D1767(bad)).toBe(false)
    }
  })

  it('r8d1767Ids 与表键一致', () => {
    expect(r8d1767Ids()).toEqual(Object.keys(R8D1767))
  })

  it('r8d1767Level / isR8D1767 一致', () => {
    for (const key of Object.keys(R8D1767)) expect(r8d1767Level(key)).toBe(r8d1767Of(key)!.level)
    const hit = Object.keys(R8D1767).find((k) => r8d1767Level(k) >= 2)!
    expect(isR8D1767(hit)).toBe(true)
    expect(isR8D1767('nope')).toBe(false)
  })

  it('r8d1767Line 含文字', () => {
    const key = Object.keys(R8D1767)[0]
    expect(r8d1767Line(key)).toContain(r8d1767Of(key)!.text)
  })
})
