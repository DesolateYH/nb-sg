import { describe, it, expect } from 'vitest'
import { R8D0661, r8d0661Of, r8d0661Line, r8d0661Level, isR8D0661, r8d0661Ids } from '../shared/social/npcR8d0661'

describe('NPC 幽默韵', () => {
  it('每人都有幽默韵记录', () => {
    for (const key of Object.keys(R8D0661)) {
      const v = r8d0661Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0661Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0661)[0]
    const v = r8d0661Of(key)!
    v.text = '污染'
    expect(r8d0661Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0661Of(bad)).toBeNull()
      expect(r8d0661Line(bad)).toBe('')
      expect(r8d0661Level(bad)).toBe(0)
      expect(isR8D0661(bad)).toBe(false)
    }
  })

  it('r8d0661Ids 与表键一致', () => {
    expect(r8d0661Ids()).toEqual(Object.keys(R8D0661))
  })

  it('r8d0661Level / isR8D0661 一致', () => {
    for (const key of Object.keys(R8D0661)) expect(r8d0661Level(key)).toBe(r8d0661Of(key)!.level)
    const hit = Object.keys(R8D0661).find((k) => r8d0661Level(k) >= 1)!
    expect(isR8D0661(hit)).toBe(true)
    expect(isR8D0661('nope')).toBe(false)
  })

  it('r8d0661Line 含文字', () => {
    const key = Object.keys(R8D0661)[0]
    expect(r8d0661Line(key)).toContain(r8d0661Of(key)!.text)
  })
})
