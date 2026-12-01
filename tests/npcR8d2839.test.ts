import { describe, it, expect } from 'vitest'
import { R8D2839, r8d2839Of, r8d2839Line, r8d2839Level, isR8D2839, r8d2839Ids } from '../shared/social/npcR8d2839'

describe('NPC 温和肃', () => {
  it('每人都有温和肃记录', () => {
    for (const key of Object.keys(R8D2839)) {
      const v = r8d2839Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2839Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2839)[0]
    const v = r8d2839Of(key)!
    v.text = '污染'
    expect(r8d2839Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2839Of(bad)).toBeNull()
      expect(r8d2839Line(bad)).toBe('')
      expect(r8d2839Level(bad)).toBe(0)
      expect(isR8D2839(bad)).toBe(false)
    }
  })

  it('r8d2839Ids 与表键一致', () => {
    expect(r8d2839Ids()).toEqual(Object.keys(R8D2839))
  })

  it('r8d2839Level / isR8D2839 一致', () => {
    for (const key of Object.keys(R8D2839)) expect(r8d2839Level(key)).toBe(r8d2839Of(key)!.level)
    const hit = Object.keys(R8D2839).find((k) => r8d2839Level(k) >= 4)!
    expect(isR8D2839(hit)).toBe(true)
    expect(isR8D2839('nope')).toBe(false)
  })

  it('r8d2839Line 含文字', () => {
    const key = Object.keys(R8D2839)[0]
    expect(r8d2839Line(key)).toContain(r8d2839Of(key)!.text)
  })
})
