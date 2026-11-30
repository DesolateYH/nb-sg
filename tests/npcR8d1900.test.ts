import { describe, it, expect } from 'vitest'
import { R8D1900, r8d1900Of, r8d1900Line, r8d1900Level, isR8D1900, r8d1900Ids } from '../shared/social/npcR8d1900'

describe('NPC 灵巧格', () => {
  it('每人都有灵巧格记录', () => {
    for (const key of Object.keys(R8D1900)) {
      const v = r8d1900Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1900Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1900)[0]
    const v = r8d1900Of(key)!
    v.text = '污染'
    expect(r8d1900Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1900Of(bad)).toBeNull()
      expect(r8d1900Line(bad)).toBe('')
      expect(r8d1900Level(bad)).toBe(0)
      expect(isR8D1900(bad)).toBe(false)
    }
  })

  it('r8d1900Ids 与表键一致', () => {
    expect(r8d1900Ids()).toEqual(Object.keys(R8D1900))
  })

  it('r8d1900Level / isR8D1900 一致', () => {
    for (const key of Object.keys(R8D1900)) expect(r8d1900Level(key)).toBe(r8d1900Of(key)!.level)
    const hit = Object.keys(R8D1900).find((k) => r8d1900Level(k) >= 5)!
    expect(isR8D1900(hit)).toBe(true)
    expect(isR8D1900('nope')).toBe(false)
  })

  it('r8d1900Line 含文字', () => {
    const key = Object.keys(R8D1900)[0]
    expect(r8d1900Line(key)).toContain(r8d1900Of(key)!.text)
  })
})
