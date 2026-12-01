import { describe, it, expect } from 'vitest'
import { R8D2845, r8d2845Of, r8d2845Line, r8d2845Level, isR8D2845, r8d2845Ids } from '../shared/social/npcR8d2845'

describe('NPC 警觉肃', () => {
  it('每人都有警觉肃记录', () => {
    for (const key of Object.keys(R8D2845)) {
      const v = r8d2845Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2845Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2845)[0]
    const v = r8d2845Of(key)!
    v.text = '污染'
    expect(r8d2845Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2845Of(bad)).toBeNull()
      expect(r8d2845Line(bad)).toBe('')
      expect(r8d2845Level(bad)).toBe(0)
      expect(isR8D2845(bad)).toBe(false)
    }
  })

  it('r8d2845Ids 与表键一致', () => {
    expect(r8d2845Ids()).toEqual(Object.keys(R8D2845))
  })

  it('r8d2845Level / isR8D2845 一致', () => {
    for (const key of Object.keys(R8D2845)) expect(r8d2845Level(key)).toBe(r8d2845Of(key)!.level)
    const hit = Object.keys(R8D2845).find((k) => r8d2845Level(k) >= 5)!
    expect(isR8D2845(hit)).toBe(true)
    expect(isR8D2845('nope')).toBe(false)
  })

  it('r8d2845Line 含文字', () => {
    const key = Object.keys(R8D2845)[0]
    expect(r8d2845Line(key)).toContain(r8d2845Of(key)!.text)
  })
})
