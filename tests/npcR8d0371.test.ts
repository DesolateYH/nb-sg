import { describe, it, expect } from 'vitest'
import { R8D0371, r8d0371Of, r8d0371Line, r8d0371Level, isR8D0371, r8d0371Ids } from '../shared/social/npcR8d0371'

describe('NPC 大胆心', () => {
  it('每人都有大胆心记录', () => {
    for (const key of Object.keys(R8D0371)) {
      const v = r8d0371Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0371Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0371)[0]
    const v = r8d0371Of(key)!
    v.text = '污染'
    expect(r8d0371Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0371Of(bad)).toBeNull()
      expect(r8d0371Line(bad)).toBe('')
      expect(r8d0371Level(bad)).toBe(0)
      expect(isR8D0371(bad)).toBe(false)
    }
  })

  it('r8d0371Ids 与表键一致', () => {
    expect(r8d0371Ids()).toEqual(Object.keys(R8D0371))
  })

  it('r8d0371Level / isR8D0371 一致', () => {
    for (const key of Object.keys(R8D0371)) expect(r8d0371Level(key)).toBe(r8d0371Of(key)!.level)
    const hit = Object.keys(R8D0371).find((k) => r8d0371Level(k) >= 1)!
    expect(isR8D0371(hit)).toBe(true)
    expect(isR8D0371('nope')).toBe(false)
  })

  it('r8d0371Line 含文字', () => {
    const key = Object.keys(R8D0371)[0]
    expect(r8d0371Line(key)).toContain(r8d0371Of(key)!.text)
  })
})
