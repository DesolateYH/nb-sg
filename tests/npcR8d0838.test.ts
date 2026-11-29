import { describe, it, expect } from 'vitest'
import { R8D0838, r8d0838Of, r8d0838Line, r8d0838Level, isR8D0838, r8d0838Ids } from '../shared/social/npcR8d0838'

describe('NPC 和善胆', () => {
  it('每人都有和善胆记录', () => {
    for (const key of Object.keys(R8D0838)) {
      const v = r8d0838Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0838Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0838)[0]
    const v = r8d0838Of(key)!
    v.text = '污染'
    expect(r8d0838Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0838Of(bad)).toBeNull()
      expect(r8d0838Line(bad)).toBe('')
      expect(r8d0838Level(bad)).toBe(0)
      expect(isR8D0838(bad)).toBe(false)
    }
  })

  it('r8d0838Ids 与表键一致', () => {
    expect(r8d0838Ids()).toEqual(Object.keys(R8D0838))
  })

  it('r8d0838Level / isR8D0838 一致', () => {
    for (const key of Object.keys(R8D0838)) expect(r8d0838Level(key)).toBe(r8d0838Of(key)!.level)
    const hit = Object.keys(R8D0838).find((k) => r8d0838Level(k) >= 3)!
    expect(isR8D0838(hit)).toBe(true)
    expect(isR8D0838('nope')).toBe(false)
  })

  it('r8d0838Line 含文字', () => {
    const key = Object.keys(R8D0838)[0]
    expect(r8d0838Line(key)).toContain(r8d0838Of(key)!.text)
  })
})
