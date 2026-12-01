import { describe, it, expect } from 'vitest'
import { R8D2838, r8d2838Of, r8d2838Line, r8d2838Level, isR8D2838, r8d2838Ids } from '../shared/social/npcR8d2838'

describe('NPC 和善肃', () => {
  it('每人都有和善肃记录', () => {
    for (const key of Object.keys(R8D2838)) {
      const v = r8d2838Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2838Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2838)[0]
    const v = r8d2838Of(key)!
    v.text = '污染'
    expect(r8d2838Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2838Of(bad)).toBeNull()
      expect(r8d2838Line(bad)).toBe('')
      expect(r8d2838Level(bad)).toBe(0)
      expect(isR8D2838(bad)).toBe(false)
    }
  })

  it('r8d2838Ids 与表键一致', () => {
    expect(r8d2838Ids()).toEqual(Object.keys(R8D2838))
  })

  it('r8d2838Level / isR8D2838 一致', () => {
    for (const key of Object.keys(R8D2838)) expect(r8d2838Level(key)).toBe(r8d2838Of(key)!.level)
    const hit = Object.keys(R8D2838).find((k) => r8d2838Level(k) >= 3)!
    expect(isR8D2838(hit)).toBe(true)
    expect(isR8D2838('nope')).toBe(false)
  })

  it('r8d2838Line 含文字', () => {
    const key = Object.keys(R8D2838)[0]
    expect(r8d2838Line(key)).toContain(r8d2838Of(key)!.text)
  })
})
