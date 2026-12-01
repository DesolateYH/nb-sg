import { describe, it, expect } from 'vitest'
import { R8D2815, r8d2815Of, r8d2815Line, r8d2815Level, isR8D2815, r8d2815Ids } from '../shared/social/npcR8d2815'

describe('NPC 刚强肃', () => {
  it('每人都有刚强肃记录', () => {
    for (const key of Object.keys(R8D2815)) {
      const v = r8d2815Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2815Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2815)[0]
    const v = r8d2815Of(key)!
    v.text = '污染'
    expect(r8d2815Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2815Of(bad)).toBeNull()
      expect(r8d2815Line(bad)).toBe('')
      expect(r8d2815Level(bad)).toBe(0)
      expect(isR8D2815(bad)).toBe(false)
    }
  })

  it('r8d2815Ids 与表键一致', () => {
    expect(r8d2815Ids()).toEqual(Object.keys(R8D2815))
  })

  it('r8d2815Level / isR8D2815 一致', () => {
    for (const key of Object.keys(R8D2815)) expect(r8d2815Level(key)).toBe(r8d2815Of(key)!.level)
    const hit = Object.keys(R8D2815).find((k) => r8d2815Level(k) >= 5)!
    expect(isR8D2815(hit)).toBe(true)
    expect(isR8D2815('nope')).toBe(false)
  })

  it('r8d2815Line 含文字', () => {
    const key = Object.keys(R8D2815)[0]
    expect(r8d2815Line(key)).toContain(r8d2815Of(key)!.text)
  })
})
