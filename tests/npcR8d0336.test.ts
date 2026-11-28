import { describe, it, expect } from 'vitest'
import { R8D0336, r8d0336Of, r8d0336Line, r8d0336Level, isR8D0336, r8d0336Ids } from '../shared/social/npcR8d0336'

describe('NPC 大度心', () => {
  it('每人都有大度心记录', () => {
    for (const key of Object.keys(R8D0336)) {
      const v = r8d0336Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0336Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0336)[0]
    const v = r8d0336Of(key)!
    v.text = '污染'
    expect(r8d0336Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0336Of(bad)).toBeNull()
      expect(r8d0336Line(bad)).toBe('')
      expect(r8d0336Level(bad)).toBe(0)
      expect(isR8D0336(bad)).toBe(false)
    }
  })

  it('r8d0336Ids 与表键一致', () => {
    expect(r8d0336Ids()).toEqual(Object.keys(R8D0336))
  })

  it('r8d0336Level / isR8D0336 一致', () => {
    for (const key of Object.keys(R8D0336)) expect(r8d0336Level(key)).toBe(r8d0336Of(key)!.level)
    const hit = Object.keys(R8D0336).find((k) => r8d0336Level(k) >= 1)!
    expect(isR8D0336(hit)).toBe(true)
    expect(isR8D0336('nope')).toBe(false)
  })

  it('r8d0336Line 含文字', () => {
    const key = Object.keys(R8D0336)[0]
    expect(r8d0336Line(key)).toContain(r8d0336Of(key)!.text)
  })
})
