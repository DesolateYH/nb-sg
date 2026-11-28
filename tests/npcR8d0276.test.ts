import { describe, it, expect } from 'vitest'
import { R8D0276, r8d0276Of, r8d0276Line, r8d0276Level, isR8D0276, r8d0276Ids } from '../shared/social/npcR8d0276'

describe('NPC 直率性', () => {
  it('每人都有直率性记录', () => {
    for (const key of Object.keys(R8D0276)) {
      const v = r8d0276Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0276Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0276)[0]
    const v = r8d0276Of(key)!
    v.text = '污染'
    expect(r8d0276Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0276Of(bad)).toBeNull()
      expect(r8d0276Line(bad)).toBe('')
      expect(r8d0276Level(bad)).toBe(0)
      expect(isR8D0276(bad)).toBe(false)
    }
  })

  it('r8d0276Ids 与表键一致', () => {
    expect(r8d0276Ids()).toEqual(Object.keys(R8D0276))
  })

  it('r8d0276Level / isR8D0276 一致', () => {
    for (const key of Object.keys(R8D0276)) expect(r8d0276Level(key)).toBe(r8d0276Of(key)!.level)
    const hit = Object.keys(R8D0276).find((k) => r8d0276Level(k) >= 1)!
    expect(isR8D0276(hit)).toBe(true)
    expect(isR8D0276('nope')).toBe(false)
  })

  it('r8d0276Line 含文字', () => {
    const key = Object.keys(R8D0276)[0]
    expect(r8d0276Line(key)).toContain(r8d0276Of(key)!.text)
  })
})
