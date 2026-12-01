import { describe, it, expect } from 'vitest'
import { R8D2683, r8d2683Of, r8d2683Line, r8d2683Level, isR8D2683, r8d2683Ids } from '../shared/social/npcR8d2683'

describe('NPC 勤俭韧', () => {
  it('每人都有勤俭韧记录', () => {
    for (const key of Object.keys(R8D2683)) {
      const v = r8d2683Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2683Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2683)[0]
    const v = r8d2683Of(key)!
    v.text = '污染'
    expect(r8d2683Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2683Of(bad)).toBeNull()
      expect(r8d2683Line(bad)).toBe('')
      expect(r8d2683Level(bad)).toBe(0)
      expect(isR8D2683(bad)).toBe(false)
    }
  })

  it('r8d2683Ids 与表键一致', () => {
    expect(r8d2683Ids()).toEqual(Object.keys(R8D2683))
  })

  it('r8d2683Level / isR8D2683 一致', () => {
    for (const key of Object.keys(R8D2683)) expect(r8d2683Level(key)).toBe(r8d2683Of(key)!.level)
    const hit = Object.keys(R8D2683).find((k) => r8d2683Level(k) >= 3)!
    expect(isR8D2683(hit)).toBe(true)
    expect(isR8D2683('nope')).toBe(false)
  })

  it('r8d2683Line 含文字', () => {
    const key = Object.keys(R8D2683)[0]
    expect(r8d2683Line(key)).toContain(r8d2683Of(key)!.text)
  })
})
