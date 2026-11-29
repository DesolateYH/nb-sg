import { describe, it, expect } from 'vitest'
import { R8D0982, r8d0982Of, r8d0982Line, r8d0982Level, isR8D0982, r8d0982Ids } from '../shared/social/npcR8d0982'

describe('NPC 周到锋', () => {
  it('每人都有周到锋记录', () => {
    for (const key of Object.keys(R8D0982)) {
      const v = r8d0982Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0982Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0982)[0]
    const v = r8d0982Of(key)!
    v.text = '污染'
    expect(r8d0982Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0982Of(bad)).toBeNull()
      expect(r8d0982Line(bad)).toBe('')
      expect(r8d0982Level(bad)).toBe(0)
      expect(isR8D0982(bad)).toBe(false)
    }
  })

  it('r8d0982Ids 与表键一致', () => {
    expect(r8d0982Ids()).toEqual(Object.keys(R8D0982))
  })

  it('r8d0982Level / isR8D0982 一致', () => {
    for (const key of Object.keys(R8D0982)) expect(r8d0982Level(key)).toBe(r8d0982Of(key)!.level)
    const hit = Object.keys(R8D0982).find((k) => r8d0982Level(k) >= 2)!
    expect(isR8D0982(hit)).toBe(true)
    expect(isR8D0982('nope')).toBe(false)
  })

  it('r8d0982Line 含文字', () => {
    const key = Object.keys(R8D0982)[0]
    expect(r8d0982Line(key)).toContain(r8d0982Of(key)!.text)
  })
})
