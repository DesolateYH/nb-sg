import { describe, it, expect } from 'vitest'
import { R8D0597, r8d0597Of, r8d0597Line, r8d0597Level, isR8D0597, r8d0597Ids } from '../shared/social/npcR8d0597'

describe('NPC 恒心神', () => {
  it('每人都有恒心神记录', () => {
    for (const key of Object.keys(R8D0597)) {
      const v = r8d0597Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0597Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0597)[0]
    const v = r8d0597Of(key)!
    v.text = '污染'
    expect(r8d0597Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0597Of(bad)).toBeNull()
      expect(r8d0597Line(bad)).toBe('')
      expect(r8d0597Level(bad)).toBe(0)
      expect(isR8D0597(bad)).toBe(false)
    }
  })

  it('r8d0597Ids 与表键一致', () => {
    expect(r8d0597Ids()).toEqual(Object.keys(R8D0597))
  })

  it('r8d0597Level / isR8D0597 一致', () => {
    for (const key of Object.keys(R8D0597)) expect(r8d0597Level(key)).toBe(r8d0597Of(key)!.level)
    const hit = Object.keys(R8D0597).find((k) => r8d0597Level(k) >= 2)!
    expect(isR8D0597(hit)).toBe(true)
    expect(isR8D0597('nope')).toBe(false)
  })

  it('r8d0597Line 含文字', () => {
    const key = Object.keys(R8D0597)[0]
    expect(r8d0597Line(key)).toContain(r8d0597Of(key)!.text)
  })
})
