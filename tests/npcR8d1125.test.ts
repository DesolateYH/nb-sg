import { describe, it, expect } from 'vitest'
import { R8D1125, r8d1125Of, r8d1125Line, r8d1125Level, isR8D1125, r8d1125Ids } from '../shared/social/npcR8d1125'

describe('NPC 耐心情', () => {
  it('每人都有耐心情记录', () => {
    for (const key of Object.keys(R8D1125)) {
      const v = r8d1125Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1125Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1125)[0]
    const v = r8d1125Of(key)!
    v.text = '污染'
    expect(r8d1125Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1125Of(bad)).toBeNull()
      expect(r8d1125Line(bad)).toBe('')
      expect(r8d1125Level(bad)).toBe(0)
      expect(isR8D1125(bad)).toBe(false)
    }
  })

  it('r8d1125Ids 与表键一致', () => {
    expect(r8d1125Ids()).toEqual(Object.keys(R8D1125))
  })

  it('r8d1125Level / isR8D1125 一致', () => {
    for (const key of Object.keys(R8D1125)) expect(r8d1125Level(key)).toBe(r8d1125Of(key)!.level)
    const hit = Object.keys(R8D1125).find((k) => r8d1125Level(k) >= 5)!
    expect(isR8D1125(hit)).toBe(true)
    expect(isR8D1125('nope')).toBe(false)
  })

  it('r8d1125Line 含文字', () => {
    const key = Object.keys(R8D1125)[0]
    expect(r8d1125Line(key)).toContain(r8d1125Of(key)!.text)
  })
})
