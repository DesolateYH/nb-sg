import { describe, it, expect } from 'vitest'
import { R8D2767, r8d2767Of, r8d2767Line, r8d2767Level, isR8D2767, r8d2767Ids } from '../shared/social/npcR8d2767'

describe('NPC 自立朗', () => {
  it('每人都有自立朗记录', () => {
    for (const key of Object.keys(R8D2767)) {
      const v = r8d2767Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2767Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2767)[0]
    const v = r8d2767Of(key)!
    v.text = '污染'
    expect(r8d2767Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2767Of(bad)).toBeNull()
      expect(r8d2767Line(bad)).toBe('')
      expect(r8d2767Level(bad)).toBe(0)
      expect(isR8D2767(bad)).toBe(false)
    }
  })

  it('r8d2767Ids 与表键一致', () => {
    expect(r8d2767Ids()).toEqual(Object.keys(R8D2767))
  })

  it('r8d2767Level / isR8D2767 一致', () => {
    for (const key of Object.keys(R8D2767)) expect(r8d2767Level(key)).toBe(r8d2767Of(key)!.level)
    const hit = Object.keys(R8D2767).find((k) => r8d2767Level(k) >= 2)!
    expect(isR8D2767(hit)).toBe(true)
    expect(isR8D2767('nope')).toBe(false)
  })

  it('r8d2767Line 含文字', () => {
    const key = Object.keys(R8D2767)[0]
    expect(r8d2767Line(key)).toContain(r8d2767Of(key)!.text)
  })
})
