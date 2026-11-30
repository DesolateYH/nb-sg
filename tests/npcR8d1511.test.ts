import { describe, it, expect } from 'vitest'
import { R8D1511, r8d1511Of, r8d1511Line, r8d1511Level, isR8D1511, r8d1511Ids } from '../shared/social/npcR8d1511'

describe('NPC 从容见', () => {
  it('每人都有从容见记录', () => {
    for (const key of Object.keys(R8D1511)) {
      const v = r8d1511Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1511Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1511)[0]
    const v = r8d1511Of(key)!
    v.text = '污染'
    expect(r8d1511Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1511Of(bad)).toBeNull()
      expect(r8d1511Line(bad)).toBe('')
      expect(r8d1511Level(bad)).toBe(0)
      expect(isR8D1511(bad)).toBe(false)
    }
  })

  it('r8d1511Ids 与表键一致', () => {
    expect(r8d1511Ids()).toEqual(Object.keys(R8D1511))
  })

  it('r8d1511Level / isR8D1511 一致', () => {
    for (const key of Object.keys(R8D1511)) expect(r8d1511Level(key)).toBe(r8d1511Of(key)!.level)
    const hit = Object.keys(R8D1511).find((k) => r8d1511Level(k) >= 1)!
    expect(isR8D1511(hit)).toBe(true)
    expect(isR8D1511('nope')).toBe(false)
  })

  it('r8d1511Line 含文字', () => {
    const key = Object.keys(R8D1511)[0]
    expect(r8d1511Line(key)).toContain(r8d1511Of(key)!.text)
  })
})
