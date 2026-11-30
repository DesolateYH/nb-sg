import { describe, it, expect } from 'vitest'
import { R8D1198, r8d1198Of, r8d1198Line, r8d1198Level, isR8D1198, r8d1198Ids } from '../shared/social/npcR8d1198'

describe('NPC 毅力情', () => {
  it('每人都有毅力情记录', () => {
    for (const key of Object.keys(R8D1198)) {
      const v = r8d1198Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1198Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1198)[0]
    const v = r8d1198Of(key)!
    v.text = '污染'
    expect(r8d1198Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1198Of(bad)).toBeNull()
      expect(r8d1198Line(bad)).toBe('')
      expect(r8d1198Level(bad)).toBe(0)
      expect(isR8D1198(bad)).toBe(false)
    }
  })

  it('r8d1198Ids 与表键一致', () => {
    expect(r8d1198Ids()).toEqual(Object.keys(R8D1198))
  })

  it('r8d1198Level / isR8D1198 一致', () => {
    for (const key of Object.keys(R8D1198)) expect(r8d1198Level(key)).toBe(r8d1198Of(key)!.level)
    const hit = Object.keys(R8D1198).find((k) => r8d1198Level(k) >= 3)!
    expect(isR8D1198(hit)).toBe(true)
    expect(isR8D1198('nope')).toBe(false)
  })

  it('r8d1198Line 含文字', () => {
    const key = Object.keys(R8D1198)[0]
    expect(r8d1198Line(key)).toContain(r8d1198Of(key)!.text)
  })
})
