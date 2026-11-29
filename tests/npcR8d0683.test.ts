import { describe, it, expect } from 'vitest'
import { R8D0683, r8d0683Of, r8d0683Line, r8d0683Level, isR8D0683, r8d0683Ids } from '../shared/social/npcR8d0683'

describe('NPC 勤俭韵', () => {
  it('每人都有勤俭韵记录', () => {
    for (const key of Object.keys(R8D0683)) {
      const v = r8d0683Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0683Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0683)[0]
    const v = r8d0683Of(key)!
    v.text = '污染'
    expect(r8d0683Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0683Of(bad)).toBeNull()
      expect(r8d0683Line(bad)).toBe('')
      expect(r8d0683Level(bad)).toBe(0)
      expect(isR8D0683(bad)).toBe(false)
    }
  })

  it('r8d0683Ids 与表键一致', () => {
    expect(r8d0683Ids()).toEqual(Object.keys(R8D0683))
  })

  it('r8d0683Level / isR8D0683 一致', () => {
    for (const key of Object.keys(R8D0683)) expect(r8d0683Level(key)).toBe(r8d0683Of(key)!.level)
    const hit = Object.keys(R8D0683).find((k) => r8d0683Level(k) >= 3)!
    expect(isR8D0683(hit)).toBe(true)
    expect(isR8D0683('nope')).toBe(false)
  })

  it('r8d0683Line 含文字', () => {
    const key = Object.keys(R8D0683)[0]
    expect(r8d0683Line(key)).toContain(r8d0683Of(key)!.text)
  })
})
