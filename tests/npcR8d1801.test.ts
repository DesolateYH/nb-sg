import { describe, it, expect } from 'vitest'
import { R8D1801, r8d1801Of, r8d1801Line, r8d1801Level, isR8D1801, r8d1801Ids } from '../shared/social/npcR8d1801'

describe('NPC 聪慧格', () => {
  it('每人都有聪慧格记录', () => {
    for (const key of Object.keys(R8D1801)) {
      const v = r8d1801Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1801Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1801)[0]
    const v = r8d1801Of(key)!
    v.text = '污染'
    expect(r8d1801Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1801Of(bad)).toBeNull()
      expect(r8d1801Line(bad)).toBe('')
      expect(r8d1801Level(bad)).toBe(0)
      expect(isR8D1801(bad)).toBe(false)
    }
  })

  it('r8d1801Ids 与表键一致', () => {
    expect(r8d1801Ids()).toEqual(Object.keys(R8D1801))
  })

  it('r8d1801Level / isR8D1801 一致', () => {
    for (const key of Object.keys(R8D1801)) expect(r8d1801Level(key)).toBe(r8d1801Of(key)!.level)
    const hit = Object.keys(R8D1801).find((k) => r8d1801Level(k) >= 1)!
    expect(isR8D1801(hit)).toBe(true)
    expect(isR8D1801('nope')).toBe(false)
  })

  it('r8d1801Line 含文字', () => {
    const key = Object.keys(R8D1801)[0]
    expect(r8d1801Line(key)).toContain(r8d1801Of(key)!.text)
  })
})
