import { describe, it, expect } from 'vitest'
import { R8D2065, r8d2065Of, r8d2065Line, r8d2065Level, isR8D2065, r8d2065Ids } from '../shared/social/npcR8d2065'

describe('NPC 自信风', () => {
  it('每人都有自信风记录', () => {
    for (const key of Object.keys(R8D2065)) {
      const v = r8d2065Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2065Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2065)[0]
    const v = r8d2065Of(key)!
    v.text = '污染'
    expect(r8d2065Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2065Of(bad)).toBeNull()
      expect(r8d2065Line(bad)).toBe('')
      expect(r8d2065Level(bad)).toBe(0)
      expect(isR8D2065(bad)).toBe(false)
    }
  })

  it('r8d2065Ids 与表键一致', () => {
    expect(r8d2065Ids()).toEqual(Object.keys(R8D2065))
  })

  it('r8d2065Level / isR8D2065 一致', () => {
    for (const key of Object.keys(R8D2065)) expect(r8d2065Level(key)).toBe(r8d2065Of(key)!.level)
    const hit = Object.keys(R8D2065).find((k) => r8d2065Level(k) >= 5)!
    expect(isR8D2065(hit)).toBe(true)
    expect(isR8D2065('nope')).toBe(false)
  })

  it('r8d2065Line 含文字', () => {
    const key = Object.keys(R8D2065)[0]
    expect(r8d2065Line(key)).toContain(r8d2065Of(key)!.text)
  })
})
