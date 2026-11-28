import { describe, it, expect } from 'vitest'
import { R8D0065, r8d0065Of, r8d0065Line, r8d0065Level, isR8D0065, r8d0065Ids } from '../shared/social/npcR8d0065'

describe('NPC 自信度', () => {
  it('每人都有自信度记录', () => {
    for (const key of Object.keys(R8D0065)) {
      const v = r8d0065Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0065Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0065)[0]
    const v = r8d0065Of(key)!
    v.text = '污染'
    expect(r8d0065Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0065Of(bad)).toBeNull()
      expect(r8d0065Line(bad)).toBe('')
      expect(r8d0065Level(bad)).toBe(0)
      expect(isR8D0065(bad)).toBe(false)
    }
  })

  it('r8d0065Ids 与表键一致', () => {
    expect(r8d0065Ids()).toEqual(Object.keys(R8D0065))
  })

  it('r8d0065Level / isR8D0065 一致', () => {
    for (const key of Object.keys(R8D0065)) expect(r8d0065Level(key)).toBe(r8d0065Of(key)!.level)
    const hit = Object.keys(R8D0065).find((k) => r8d0065Level(k) >= 5)!
    expect(isR8D0065(hit)).toBe(true)
    expect(isR8D0065('nope')).toBe(false)
  })

  it('r8d0065Line 含文字', () => {
    const key = Object.keys(R8D0065)[0]
    expect(r8d0065Line(key)).toContain(r8d0065Of(key)!.text)
  })
})
