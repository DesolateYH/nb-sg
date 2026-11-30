import { describe, it, expect } from 'vitest'
import { R8D1838, r8d1838Of, r8d1838Line, r8d1838Level, isR8D1838, r8d1838Ids } from '../shared/social/npcR8d1838'

describe('NPC 和善格', () => {
  it('每人都有和善格记录', () => {
    for (const key of Object.keys(R8D1838)) {
      const v = r8d1838Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1838Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1838)[0]
    const v = r8d1838Of(key)!
    v.text = '污染'
    expect(r8d1838Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1838Of(bad)).toBeNull()
      expect(r8d1838Line(bad)).toBe('')
      expect(r8d1838Level(bad)).toBe(0)
      expect(isR8D1838(bad)).toBe(false)
    }
  })

  it('r8d1838Ids 与表键一致', () => {
    expect(r8d1838Ids()).toEqual(Object.keys(R8D1838))
  })

  it('r8d1838Level / isR8D1838 一致', () => {
    for (const key of Object.keys(R8D1838)) expect(r8d1838Level(key)).toBe(r8d1838Of(key)!.level)
    const hit = Object.keys(R8D1838).find((k) => r8d1838Level(k) >= 3)!
    expect(isR8D1838(hit)).toBe(true)
    expect(isR8D1838('nope')).toBe(false)
  })

  it('r8d1838Line 含文字', () => {
    const key = Object.keys(R8D1838)[0]
    expect(r8d1838Line(key)).toContain(r8d1838Of(key)!.text)
  })
})
