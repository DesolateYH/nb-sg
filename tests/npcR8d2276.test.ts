import { describe, it, expect } from 'vitest'
import { R8D2276, r8d2276Of, r8d2276Line, r8d2276Level, isR8D2276, r8d2276Ids } from '../shared/social/npcR8d2276'

describe('NPC 直率态', () => {
  it('每人都有直率态记录', () => {
    for (const key of Object.keys(R8D2276)) {
      const v = r8d2276Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2276Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2276)[0]
    const v = r8d2276Of(key)!
    v.text = '污染'
    expect(r8d2276Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2276Of(bad)).toBeNull()
      expect(r8d2276Line(bad)).toBe('')
      expect(r8d2276Level(bad)).toBe(0)
      expect(isR8D2276(bad)).toBe(false)
    }
  })

  it('r8d2276Ids 与表键一致', () => {
    expect(r8d2276Ids()).toEqual(Object.keys(R8D2276))
  })

  it('r8d2276Level / isR8D2276 一致', () => {
    for (const key of Object.keys(R8D2276)) expect(r8d2276Level(key)).toBe(r8d2276Of(key)!.level)
    const hit = Object.keys(R8D2276).find((k) => r8d2276Level(k) >= 1)!
    expect(isR8D2276(hit)).toBe(true)
    expect(isR8D2276('nope')).toBe(false)
  })

  it('r8d2276Line 含文字', () => {
    const key = Object.keys(R8D2276)[0]
    expect(r8d2276Line(key)).toContain(r8d2276Of(key)!.text)
  })
})
