import { describe, it, expect } from 'vitest'
import { R8D1841, r8d1841Of, r8d1841Line, r8d1841Level, isR8D1841, r8d1841Ids } from '../shared/social/npcR8d1841'

describe('NPC 谦逊格', () => {
  it('每人都有谦逊格记录', () => {
    for (const key of Object.keys(R8D1841)) {
      const v = r8d1841Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1841Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1841)[0]
    const v = r8d1841Of(key)!
    v.text = '污染'
    expect(r8d1841Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1841Of(bad)).toBeNull()
      expect(r8d1841Line(bad)).toBe('')
      expect(r8d1841Level(bad)).toBe(0)
      expect(isR8D1841(bad)).toBe(false)
    }
  })

  it('r8d1841Ids 与表键一致', () => {
    expect(r8d1841Ids()).toEqual(Object.keys(R8D1841))
  })

  it('r8d1841Level / isR8D1841 一致', () => {
    for (const key of Object.keys(R8D1841)) expect(r8d1841Level(key)).toBe(r8d1841Of(key)!.level)
    const hit = Object.keys(R8D1841).find((k) => r8d1841Level(k) >= 1)!
    expect(isR8D1841(hit)).toBe(true)
    expect(isR8D1841('nope')).toBe(false)
  })

  it('r8d1841Line 含文字', () => {
    const key = Object.keys(R8D1841)[0]
    expect(r8d1841Line(key)).toContain(r8d1841Of(key)!.text)
  })
})
