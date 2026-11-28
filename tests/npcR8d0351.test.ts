import { describe, it, expect } from 'vitest'
import { R8D0351, r8d0351Of, r8d0351Line, r8d0351Level, isR8D0351, r8d0351Ids } from '../shared/social/npcR8d0351'

describe('NPC 正直心', () => {
  it('每人都有正直心记录', () => {
    for (const key of Object.keys(R8D0351)) {
      const v = r8d0351Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0351Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0351)[0]
    const v = r8d0351Of(key)!
    v.text = '污染'
    expect(r8d0351Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0351Of(bad)).toBeNull()
      expect(r8d0351Line(bad)).toBe('')
      expect(r8d0351Level(bad)).toBe(0)
      expect(isR8D0351(bad)).toBe(false)
    }
  })

  it('r8d0351Ids 与表键一致', () => {
    expect(r8d0351Ids()).toEqual(Object.keys(R8D0351))
  })

  it('r8d0351Level / isR8D0351 一致', () => {
    for (const key of Object.keys(R8D0351)) expect(r8d0351Level(key)).toBe(r8d0351Of(key)!.level)
    const hit = Object.keys(R8D0351).find((k) => r8d0351Level(k) >= 1)!
    expect(isR8D0351(hit)).toBe(true)
    expect(isR8D0351('nope')).toBe(false)
  })

  it('r8d0351Line 含文字', () => {
    const key = Object.keys(R8D0351)[0]
    expect(r8d0351Line(key)).toContain(r8d0351Of(key)!.text)
  })
})
