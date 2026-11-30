import { describe, it, expect } from 'vitest'
import { R8D1683, r8d1683Of, r8d1683Line, r8d1683Level, isR8D1683, r8d1683Ids } from '../shared/social/npcR8d1683'

describe('NPC 勤俭识', () => {
  it('每人都有勤俭识记录', () => {
    for (const key of Object.keys(R8D1683)) {
      const v = r8d1683Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1683Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1683)[0]
    const v = r8d1683Of(key)!
    v.text = '污染'
    expect(r8d1683Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1683Of(bad)).toBeNull()
      expect(r8d1683Line(bad)).toBe('')
      expect(r8d1683Level(bad)).toBe(0)
      expect(isR8D1683(bad)).toBe(false)
    }
  })

  it('r8d1683Ids 与表键一致', () => {
    expect(r8d1683Ids()).toEqual(Object.keys(R8D1683))
  })

  it('r8d1683Level / isR8D1683 一致', () => {
    for (const key of Object.keys(R8D1683)) expect(r8d1683Level(key)).toBe(r8d1683Of(key)!.level)
    const hit = Object.keys(R8D1683).find((k) => r8d1683Level(k) >= 3)!
    expect(isR8D1683(hit)).toBe(true)
    expect(isR8D1683('nope')).toBe(false)
  })

  it('r8d1683Line 含文字', () => {
    const key = Object.keys(R8D1683)[0]
    expect(r8d1683Line(key)).toContain(r8d1683Of(key)!.text)
  })
})
