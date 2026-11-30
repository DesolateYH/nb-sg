import { describe, it, expect } from 'vitest'
import { R8D1661, r8d1661Of, r8d1661Line, r8d1661Level, isR8D1661, r8d1661Ids } from '../shared/social/npcR8d1661'

describe('NPC 幽默识', () => {
  it('每人都有幽默识记录', () => {
    for (const key of Object.keys(R8D1661)) {
      const v = r8d1661Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1661Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1661)[0]
    const v = r8d1661Of(key)!
    v.text = '污染'
    expect(r8d1661Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1661Of(bad)).toBeNull()
      expect(r8d1661Line(bad)).toBe('')
      expect(r8d1661Level(bad)).toBe(0)
      expect(isR8D1661(bad)).toBe(false)
    }
  })

  it('r8d1661Ids 与表键一致', () => {
    expect(r8d1661Ids()).toEqual(Object.keys(R8D1661))
  })

  it('r8d1661Level / isR8D1661 一致', () => {
    for (const key of Object.keys(R8D1661)) expect(r8d1661Level(key)).toBe(r8d1661Of(key)!.level)
    const hit = Object.keys(R8D1661).find((k) => r8d1661Level(k) >= 1)!
    expect(isR8D1661(hit)).toBe(true)
    expect(isR8D1661('nope')).toBe(false)
  })

  it('r8d1661Line 含文字', () => {
    const key = Object.keys(R8D1661)[0]
    expect(r8d1661Line(key)).toContain(r8d1661Of(key)!.text)
  })
})
