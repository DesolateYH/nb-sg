import { describe, it, expect } from 'vitest'
import { R8D1994, r8d1994Of, r8d1994Line, r8d1994Level, isR8D1994, r8d1994Ids } from '../shared/social/npcR8d1994'

describe('NPC 慷慨怀', () => {
  it('每人都有慷慨怀记录', () => {
    for (const key of Object.keys(R8D1994)) {
      const v = r8d1994Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1994Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1994)[0]
    const v = r8d1994Of(key)!
    v.text = '污染'
    expect(r8d1994Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1994Of(bad)).toBeNull()
      expect(r8d1994Line(bad)).toBe('')
      expect(r8d1994Level(bad)).toBe(0)
      expect(isR8D1994(bad)).toBe(false)
    }
  })

  it('r8d1994Ids 与表键一致', () => {
    expect(r8d1994Ids()).toEqual(Object.keys(R8D1994))
  })

  it('r8d1994Level / isR8D1994 一致', () => {
    for (const key of Object.keys(R8D1994)) expect(r8d1994Level(key)).toBe(r8d1994Of(key)!.level)
    const hit = Object.keys(R8D1994).find((k) => r8d1994Level(k) >= 4)!
    expect(isR8D1994(hit)).toBe(true)
    expect(isR8D1994('nope')).toBe(false)
  })

  it('r8d1994Line 含文字', () => {
    const key = Object.keys(R8D1994)[0]
    expect(r8d1994Line(key)).toContain(r8d1994Of(key)!.text)
  })
})
