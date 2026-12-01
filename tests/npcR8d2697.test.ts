import { describe, it, expect } from 'vitest'
import { R8D2697, r8d2697Of, r8d2697Line, r8d2697Level, isR8D2697, r8d2697Ids } from '../shared/social/npcR8d2697'

describe('NPC 恒心韧', () => {
  it('每人都有恒心韧记录', () => {
    for (const key of Object.keys(R8D2697)) {
      const v = r8d2697Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2697Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2697)[0]
    const v = r8d2697Of(key)!
    v.text = '污染'
    expect(r8d2697Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2697Of(bad)).toBeNull()
      expect(r8d2697Line(bad)).toBe('')
      expect(r8d2697Level(bad)).toBe(0)
      expect(isR8D2697(bad)).toBe(false)
    }
  })

  it('r8d2697Ids 与表键一致', () => {
    expect(r8d2697Ids()).toEqual(Object.keys(R8D2697))
  })

  it('r8d2697Level / isR8D2697 一致', () => {
    for (const key of Object.keys(R8D2697)) expect(r8d2697Level(key)).toBe(r8d2697Of(key)!.level)
    const hit = Object.keys(R8D2697).find((k) => r8d2697Level(k) >= 2)!
    expect(isR8D2697(hit)).toBe(true)
    expect(isR8D2697('nope')).toBe(false)
  })

  it('r8d2697Line 含文字', () => {
    const key = Object.keys(R8D2697)[0]
    expect(r8d2697Line(key)).toContain(r8d2697Of(key)!.text)
  })
})
