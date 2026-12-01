import { describe, it, expect } from 'vitest'
import { R8D2841, r8d2841Of, r8d2841Line, r8d2841Level, isR8D2841, r8d2841Ids } from '../shared/social/npcR8d2841'

describe('NPC 谦逊肃', () => {
  it('每人都有谦逊肃记录', () => {
    for (const key of Object.keys(R8D2841)) {
      const v = r8d2841Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2841Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2841)[0]
    const v = r8d2841Of(key)!
    v.text = '污染'
    expect(r8d2841Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2841Of(bad)).toBeNull()
      expect(r8d2841Line(bad)).toBe('')
      expect(r8d2841Level(bad)).toBe(0)
      expect(isR8D2841(bad)).toBe(false)
    }
  })

  it('r8d2841Ids 与表键一致', () => {
    expect(r8d2841Ids()).toEqual(Object.keys(R8D2841))
  })

  it('r8d2841Level / isR8D2841 一致', () => {
    for (const key of Object.keys(R8D2841)) expect(r8d2841Level(key)).toBe(r8d2841Of(key)!.level)
    const hit = Object.keys(R8D2841).find((k) => r8d2841Level(k) >= 1)!
    expect(isR8D2841(hit)).toBe(true)
    expect(isR8D2841('nope')).toBe(false)
  })

  it('r8d2841Line 含文字', () => {
    const key = Object.keys(R8D2841)[0]
    expect(r8d2841Line(key)).toContain(r8d2841Of(key)!.text)
  })
})
