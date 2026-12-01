import { describe, it, expect } from 'vitest'
import { R8D2801, r8d2801Of, r8d2801Line, r8d2801Level, isR8D2801, r8d2801Ids } from '../shared/social/npcR8d2801'

describe('NPC 聪慧肃', () => {
  it('每人都有聪慧肃记录', () => {
    for (const key of Object.keys(R8D2801)) {
      const v = r8d2801Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2801Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2801)[0]
    const v = r8d2801Of(key)!
    v.text = '污染'
    expect(r8d2801Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2801Of(bad)).toBeNull()
      expect(r8d2801Line(bad)).toBe('')
      expect(r8d2801Level(bad)).toBe(0)
      expect(isR8D2801(bad)).toBe(false)
    }
  })

  it('r8d2801Ids 与表键一致', () => {
    expect(r8d2801Ids()).toEqual(Object.keys(R8D2801))
  })

  it('r8d2801Level / isR8D2801 一致', () => {
    for (const key of Object.keys(R8D2801)) expect(r8d2801Level(key)).toBe(r8d2801Of(key)!.level)
    const hit = Object.keys(R8D2801).find((k) => r8d2801Level(k) >= 1)!
    expect(isR8D2801(hit)).toBe(true)
    expect(isR8D2801('nope')).toBe(false)
  })

  it('r8d2801Line 含文字', () => {
    const key = Object.keys(R8D2801)[0]
    expect(r8d2801Line(key)).toContain(r8d2801Of(key)!.text)
  })
})
