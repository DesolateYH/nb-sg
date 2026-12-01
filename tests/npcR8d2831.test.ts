import { describe, it, expect } from 'vitest'
import { R8D2831, r8d2831Of, r8d2831Line, r8d2831Level, isR8D2831, r8d2831Ids } from '../shared/social/npcR8d2831'

describe('NPC 热忱肃', () => {
  it('每人都有热忱肃记录', () => {
    for (const key of Object.keys(R8D2831)) {
      const v = r8d2831Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2831Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2831)[0]
    const v = r8d2831Of(key)!
    v.text = '污染'
    expect(r8d2831Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2831Of(bad)).toBeNull()
      expect(r8d2831Line(bad)).toBe('')
      expect(r8d2831Level(bad)).toBe(0)
      expect(isR8D2831(bad)).toBe(false)
    }
  })

  it('r8d2831Ids 与表键一致', () => {
    expect(r8d2831Ids()).toEqual(Object.keys(R8D2831))
  })

  it('r8d2831Level / isR8D2831 一致', () => {
    for (const key of Object.keys(R8D2831)) expect(r8d2831Level(key)).toBe(r8d2831Of(key)!.level)
    const hit = Object.keys(R8D2831).find((k) => r8d2831Level(k) >= 1)!
    expect(isR8D2831(hit)).toBe(true)
    expect(isR8D2831('nope')).toBe(false)
  })

  it('r8d2831Line 含文字', () => {
    const key = Object.keys(R8D2831)[0]
    expect(r8d2831Line(key)).toContain(r8d2831Of(key)!.text)
  })
})
