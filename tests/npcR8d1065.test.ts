import { describe, it, expect } from 'vitest'
import { R8D1065, r8d1065Of, r8d1065Line, r8d1065Level, isR8D1065, r8d1065Ids } from '../shared/social/npcR8d1065'

describe('NPC 自信志', () => {
  it('每人都有自信志记录', () => {
    for (const key of Object.keys(R8D1065)) {
      const v = r8d1065Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1065Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1065)[0]
    const v = r8d1065Of(key)!
    v.text = '污染'
    expect(r8d1065Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1065Of(bad)).toBeNull()
      expect(r8d1065Line(bad)).toBe('')
      expect(r8d1065Level(bad)).toBe(0)
      expect(isR8D1065(bad)).toBe(false)
    }
  })

  it('r8d1065Ids 与表键一致', () => {
    expect(r8d1065Ids()).toEqual(Object.keys(R8D1065))
  })

  it('r8d1065Level / isR8D1065 一致', () => {
    for (const key of Object.keys(R8D1065)) expect(r8d1065Level(key)).toBe(r8d1065Of(key)!.level)
    const hit = Object.keys(R8D1065).find((k) => r8d1065Level(k) >= 5)!
    expect(isR8D1065(hit)).toBe(true)
    expect(isR8D1065('nope')).toBe(false)
  })

  it('r8d1065Line 含文字', () => {
    const key = Object.keys(R8D1065)[0]
    expect(r8d1065Line(key)).toContain(r8d1065Of(key)!.text)
  })
})
