import { describe, it, expect } from 'vitest'
import { R8D0511, r8d0511Of, r8d0511Line, r8d0511Level, isR8D0511, r8d0511Ids } from '../shared/social/npcR8d0511'

describe('NPC 从容神', () => {
  it('每人都有从容神记录', () => {
    for (const key of Object.keys(R8D0511)) {
      const v = r8d0511Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0511Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0511)[0]
    const v = r8d0511Of(key)!
    v.text = '污染'
    expect(r8d0511Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0511Of(bad)).toBeNull()
      expect(r8d0511Line(bad)).toBe('')
      expect(r8d0511Level(bad)).toBe(0)
      expect(isR8D0511(bad)).toBe(false)
    }
  })

  it('r8d0511Ids 与表键一致', () => {
    expect(r8d0511Ids()).toEqual(Object.keys(R8D0511))
  })

  it('r8d0511Level / isR8D0511 一致', () => {
    for (const key of Object.keys(R8D0511)) expect(r8d0511Level(key)).toBe(r8d0511Of(key)!.level)
    const hit = Object.keys(R8D0511).find((k) => r8d0511Level(k) >= 1)!
    expect(isR8D0511(hit)).toBe(true)
    expect(isR8D0511('nope')).toBe(false)
  })

  it('r8d0511Line 含文字', () => {
    const key = Object.keys(R8D0511)[0]
    expect(r8d0511Line(key)).toContain(r8d0511Of(key)!.text)
  })
})
