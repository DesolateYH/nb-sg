import { describe, it, expect } from 'vitest'
import { R8D2511, r8d2511Of, r8d2511Line, r8d2511Level, isR8D2511, r8d2511Ids } from '../shared/social/npcR8d2511'

describe('NPC 从容锐', () => {
  it('每人都有从容锐记录', () => {
    for (const key of Object.keys(R8D2511)) {
      const v = r8d2511Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2511Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2511)[0]
    const v = r8d2511Of(key)!
    v.text = '污染'
    expect(r8d2511Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2511Of(bad)).toBeNull()
      expect(r8d2511Line(bad)).toBe('')
      expect(r8d2511Level(bad)).toBe(0)
      expect(isR8D2511(bad)).toBe(false)
    }
  })

  it('r8d2511Ids 与表键一致', () => {
    expect(r8d2511Ids()).toEqual(Object.keys(R8D2511))
  })

  it('r8d2511Level / isR8D2511 一致', () => {
    for (const key of Object.keys(R8D2511)) expect(r8d2511Level(key)).toBe(r8d2511Of(key)!.level)
    const hit = Object.keys(R8D2511).find((k) => r8d2511Level(k) >= 1)!
    expect(isR8D2511(hit)).toBe(true)
    expect(isR8D2511('nope')).toBe(false)
  })

  it('r8d2511Line 含文字', () => {
    const key = Object.keys(R8D2511)[0]
    expect(r8d2511Line(key)).toContain(r8d2511Of(key)!.text)
  })
})
