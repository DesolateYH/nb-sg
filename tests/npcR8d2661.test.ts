import { describe, it, expect } from 'vitest'
import { R8D2661, r8d2661Of, r8d2661Line, r8d2661Level, isR8D2661, r8d2661Ids } from '../shared/social/npcR8d2661'

describe('NPC 幽默韧', () => {
  it('每人都有幽默韧记录', () => {
    for (const key of Object.keys(R8D2661)) {
      const v = r8d2661Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2661Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2661)[0]
    const v = r8d2661Of(key)!
    v.text = '污染'
    expect(r8d2661Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2661Of(bad)).toBeNull()
      expect(r8d2661Line(bad)).toBe('')
      expect(r8d2661Level(bad)).toBe(0)
      expect(isR8D2661(bad)).toBe(false)
    }
  })

  it('r8d2661Ids 与表键一致', () => {
    expect(r8d2661Ids()).toEqual(Object.keys(R8D2661))
  })

  it('r8d2661Level / isR8D2661 一致', () => {
    for (const key of Object.keys(R8D2661)) expect(r8d2661Level(key)).toBe(r8d2661Of(key)!.level)
    const hit = Object.keys(R8D2661).find((k) => r8d2661Level(k) >= 1)!
    expect(isR8D2661(hit)).toBe(true)
    expect(isR8D2661('nope')).toBe(false)
  })

  it('r8d2661Line 含文字', () => {
    const key = Object.keys(R8D2661)[0]
    expect(r8d2661Line(key)).toContain(r8d2661Of(key)!.text)
  })
})
