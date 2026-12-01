import { describe, it, expect } from 'vitest'
import { R8D2857, r8d2857Of, r8d2857Line, r8d2857Level, isR8D2857, r8d2857Ids } from '../shared/social/npcR8d2857'

describe('NPC 慈悲肃', () => {
  it('每人都有慈悲肃记录', () => {
    for (const key of Object.keys(R8D2857)) {
      const v = r8d2857Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2857Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2857)[0]
    const v = r8d2857Of(key)!
    v.text = '污染'
    expect(r8d2857Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2857Of(bad)).toBeNull()
      expect(r8d2857Line(bad)).toBe('')
      expect(r8d2857Level(bad)).toBe(0)
      expect(isR8D2857(bad)).toBe(false)
    }
  })

  it('r8d2857Ids 与表键一致', () => {
    expect(r8d2857Ids()).toEqual(Object.keys(R8D2857))
  })

  it('r8d2857Level / isR8D2857 一致', () => {
    for (const key of Object.keys(R8D2857)) expect(r8d2857Level(key)).toBe(r8d2857Of(key)!.level)
    const hit = Object.keys(R8D2857).find((k) => r8d2857Level(k) >= 2)!
    expect(isR8D2857(hit)).toBe(true)
    expect(isR8D2857('nope')).toBe(false)
  })

  it('r8d2857Line 含文字', () => {
    const key = Object.keys(R8D2857)[0]
    expect(r8d2857Line(key)).toContain(r8d2857Of(key)!.text)
  })
})
