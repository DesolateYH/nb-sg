import { describe, it, expect } from 'vitest'
import { R8D1903, r8d1903Of, r8d1903Line, r8d1903Level, isR8D1903, r8d1903Ids } from '../shared/social/npcR8d1903'

describe('NPC 机敏怀', () => {
  it('每人都有机敏怀记录', () => {
    for (const key of Object.keys(R8D1903)) {
      const v = r8d1903Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1903Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1903)[0]
    const v = r8d1903Of(key)!
    v.text = '污染'
    expect(r8d1903Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1903Of(bad)).toBeNull()
      expect(r8d1903Line(bad)).toBe('')
      expect(r8d1903Level(bad)).toBe(0)
      expect(isR8D1903(bad)).toBe(false)
    }
  })

  it('r8d1903Ids 与表键一致', () => {
    expect(r8d1903Ids()).toEqual(Object.keys(R8D1903))
  })

  it('r8d1903Level / isR8D1903 一致', () => {
    for (const key of Object.keys(R8D1903)) expect(r8d1903Level(key)).toBe(r8d1903Of(key)!.level)
    const hit = Object.keys(R8D1903).find((k) => r8d1903Level(k) >= 3)!
    expect(isR8D1903(hit)).toBe(true)
    expect(isR8D1903('nope')).toBe(false)
  })

  it('r8d1903Line 含文字', () => {
    const key = Object.keys(R8D1903)[0]
    expect(r8d1903Line(key)).toContain(r8d1903Of(key)!.text)
  })
})
