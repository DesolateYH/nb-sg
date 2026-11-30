import { describe, it, expect } from 'vitest'
import { R8D1926, r8d1926Of, r8d1926Line, r8d1926Level, isR8D1926, r8d1926Ids } from '../shared/social/npcR8d1926'

describe('NPC 踏实怀', () => {
  it('每人都有踏实怀记录', () => {
    for (const key of Object.keys(R8D1926)) {
      const v = r8d1926Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1926Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1926)[0]
    const v = r8d1926Of(key)!
    v.text = '污染'
    expect(r8d1926Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1926Of(bad)).toBeNull()
      expect(r8d1926Line(bad)).toBe('')
      expect(r8d1926Level(bad)).toBe(0)
      expect(isR8D1926(bad)).toBe(false)
    }
  })

  it('r8d1926Ids 与表键一致', () => {
    expect(r8d1926Ids()).toEqual(Object.keys(R8D1926))
  })

  it('r8d1926Level / isR8D1926 一致', () => {
    for (const key of Object.keys(R8D1926)) expect(r8d1926Level(key)).toBe(r8d1926Of(key)!.level)
    const hit = Object.keys(R8D1926).find((k) => r8d1926Level(k) >= 1)!
    expect(isR8D1926(hit)).toBe(true)
    expect(isR8D1926('nope')).toBe(false)
  })

  it('r8d1926Line 含文字', () => {
    const key = Object.keys(R8D1926)[0]
    expect(r8d1926Line(key)).toContain(r8d1926Of(key)!.text)
  })
})
