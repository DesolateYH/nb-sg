import { describe, it, expect } from 'vitest'
import { R8D2895, r8d2895Of, r8d2895Line, r8d2895Level, isR8D2895, r8d2895Ids } from '../shared/social/npcR8d2895'

describe('NPC 大方肃', () => {
  it('每人都有大方肃记录', () => {
    for (const key of Object.keys(R8D2895)) {
      const v = r8d2895Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2895Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2895)[0]
    const v = r8d2895Of(key)!
    v.text = '污染'
    expect(r8d2895Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2895Of(bad)).toBeNull()
      expect(r8d2895Line(bad)).toBe('')
      expect(r8d2895Level(bad)).toBe(0)
      expect(isR8D2895(bad)).toBe(false)
    }
  })

  it('r8d2895Ids 与表键一致', () => {
    expect(r8d2895Ids()).toEqual(Object.keys(R8D2895))
  })

  it('r8d2895Level / isR8D2895 一致', () => {
    for (const key of Object.keys(R8D2895)) expect(r8d2895Level(key)).toBe(r8d2895Of(key)!.level)
    const hit = Object.keys(R8D2895).find((k) => r8d2895Level(k) >= 5)!
    expect(isR8D2895(hit)).toBe(true)
    expect(isR8D2895('nope')).toBe(false)
  })

  it('r8d2895Line 含文字', () => {
    const key = Object.keys(R8D2895)[0]
    expect(r8d2895Line(key)).toContain(r8d2895Of(key)!.text)
  })
})
