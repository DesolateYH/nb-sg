import { describe, it, expect } from 'vitest'
import { R8D2625, r8d2625Of, r8d2625Line, r8d2625Level, isR8D2625, r8d2625Ids } from '../shared/social/npcR8d2625'

describe('NPC 耐心韧', () => {
  it('每人都有耐心韧记录', () => {
    for (const key of Object.keys(R8D2625)) {
      const v = r8d2625Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2625Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2625)[0]
    const v = r8d2625Of(key)!
    v.text = '污染'
    expect(r8d2625Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2625Of(bad)).toBeNull()
      expect(r8d2625Line(bad)).toBe('')
      expect(r8d2625Level(bad)).toBe(0)
      expect(isR8D2625(bad)).toBe(false)
    }
  })

  it('r8d2625Ids 与表键一致', () => {
    expect(r8d2625Ids()).toEqual(Object.keys(R8D2625))
  })

  it('r8d2625Level / isR8D2625 一致', () => {
    for (const key of Object.keys(R8D2625)) expect(r8d2625Level(key)).toBe(r8d2625Of(key)!.level)
    const hit = Object.keys(R8D2625).find((k) => r8d2625Level(k) >= 5)!
    expect(isR8D2625(hit)).toBe(true)
    expect(isR8D2625('nope')).toBe(false)
  })

  it('r8d2625Line 含文字', () => {
    const key = Object.keys(R8D2625)[0]
    expect(r8d2625Line(key)).toContain(r8d2625Of(key)!.text)
  })
})
