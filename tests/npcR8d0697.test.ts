import { describe, it, expect } from 'vitest'
import { R8D0697, r8d0697Of, r8d0697Line, r8d0697Level, isR8D0697, r8d0697Ids } from '../shared/social/npcR8d0697'

describe('NPC 恒心韵', () => {
  it('每人都有恒心韵记录', () => {
    for (const key of Object.keys(R8D0697)) {
      const v = r8d0697Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0697Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0697)[0]
    const v = r8d0697Of(key)!
    v.text = '污染'
    expect(r8d0697Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0697Of(bad)).toBeNull()
      expect(r8d0697Line(bad)).toBe('')
      expect(r8d0697Level(bad)).toBe(0)
      expect(isR8D0697(bad)).toBe(false)
    }
  })

  it('r8d0697Ids 与表键一致', () => {
    expect(r8d0697Ids()).toEqual(Object.keys(R8D0697))
  })

  it('r8d0697Level / isR8D0697 一致', () => {
    for (const key of Object.keys(R8D0697)) expect(r8d0697Level(key)).toBe(r8d0697Of(key)!.level)
    const hit = Object.keys(R8D0697).find((k) => r8d0697Level(k) >= 2)!
    expect(isR8D0697(hit)).toBe(true)
    expect(isR8D0697('nope')).toBe(false)
  })

  it('r8d0697Line 含文字', () => {
    const key = Object.keys(R8D0697)[0]
    expect(r8d0697Line(key)).toContain(r8d0697Of(key)!.text)
  })
})
