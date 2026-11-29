import { describe, it, expect } from 'vitest'
import { R8D0625, r8d0625Of, r8d0625Line, r8d0625Level, isR8D0625, r8d0625Ids } from '../shared/social/npcR8d0625'

describe('NPC 耐心韵', () => {
  it('每人都有耐心韵记录', () => {
    for (const key of Object.keys(R8D0625)) {
      const v = r8d0625Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0625Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0625)[0]
    const v = r8d0625Of(key)!
    v.text = '污染'
    expect(r8d0625Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0625Of(bad)).toBeNull()
      expect(r8d0625Line(bad)).toBe('')
      expect(r8d0625Level(bad)).toBe(0)
      expect(isR8D0625(bad)).toBe(false)
    }
  })

  it('r8d0625Ids 与表键一致', () => {
    expect(r8d0625Ids()).toEqual(Object.keys(R8D0625))
  })

  it('r8d0625Level / isR8D0625 一致', () => {
    for (const key of Object.keys(R8D0625)) expect(r8d0625Level(key)).toBe(r8d0625Of(key)!.level)
    const hit = Object.keys(R8D0625).find((k) => r8d0625Level(k) >= 5)!
    expect(isR8D0625(hit)).toBe(true)
    expect(isR8D0625('nope')).toBe(false)
  })

  it('r8d0625Line 含文字', () => {
    const key = Object.keys(R8D0625)[0]
    expect(r8d0625Line(key)).toContain(r8d0625Of(key)!.text)
  })
})
