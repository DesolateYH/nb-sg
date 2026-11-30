import { describe, it, expect } from 'vitest'
import { R8D1857, r8d1857Of, r8d1857Line, r8d1857Level, isR8D1857, r8d1857Ids } from '../shared/social/npcR8d1857'

describe('NPC 慈悲格', () => {
  it('每人都有慈悲格记录', () => {
    for (const key of Object.keys(R8D1857)) {
      const v = r8d1857Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1857Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1857)[0]
    const v = r8d1857Of(key)!
    v.text = '污染'
    expect(r8d1857Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1857Of(bad)).toBeNull()
      expect(r8d1857Line(bad)).toBe('')
      expect(r8d1857Level(bad)).toBe(0)
      expect(isR8D1857(bad)).toBe(false)
    }
  })

  it('r8d1857Ids 与表键一致', () => {
    expect(r8d1857Ids()).toEqual(Object.keys(R8D1857))
  })

  it('r8d1857Level / isR8D1857 一致', () => {
    for (const key of Object.keys(R8D1857)) expect(r8d1857Level(key)).toBe(r8d1857Of(key)!.level)
    const hit = Object.keys(R8D1857).find((k) => r8d1857Level(k) >= 2)!
    expect(isR8D1857(hit)).toBe(true)
    expect(isR8D1857('nope')).toBe(false)
  })

  it('r8d1857Line 含文字', () => {
    const key = Object.keys(R8D1857)[0]
    expect(r8d1857Line(key)).toContain(r8d1857Of(key)!.text)
  })
})
