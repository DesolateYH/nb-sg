import { describe, it, expect } from 'vitest'
import { R8D2543, r8d2543Of, r8d2543Line, r8d2543Level, isR8D2543, r8d2543Ids } from '../shared/social/npcR8d2543'

describe('NPC 谨慎锐', () => {
  it('每人都有谨慎锐记录', () => {
    for (const key of Object.keys(R8D2543)) {
      const v = r8d2543Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2543Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2543)[0]
    const v = r8d2543Of(key)!
    v.text = '污染'
    expect(r8d2543Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2543Of(bad)).toBeNull()
      expect(r8d2543Line(bad)).toBe('')
      expect(r8d2543Level(bad)).toBe(0)
      expect(isR8D2543(bad)).toBe(false)
    }
  })

  it('r8d2543Ids 与表键一致', () => {
    expect(r8d2543Ids()).toEqual(Object.keys(R8D2543))
  })

  it('r8d2543Level / isR8D2543 一致', () => {
    for (const key of Object.keys(R8D2543)) expect(r8d2543Level(key)).toBe(r8d2543Of(key)!.level)
    const hit = Object.keys(R8D2543).find((k) => r8d2543Level(k) >= 3)!
    expect(isR8D2543(hit)).toBe(true)
    expect(isR8D2543('nope')).toBe(false)
  })

  it('r8d2543Line 含文字', () => {
    const key = Object.keys(R8D2543)[0]
    expect(r8d2543Line(key)).toContain(r8d2543Of(key)!.text)
  })
})
