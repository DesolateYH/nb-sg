import { describe, it, expect } from 'vitest'
import { R8D2690, r8d2690Of, r8d2690Line, r8d2690Level, isR8D2690, r8d2690Ids } from '../shared/social/npcR8d2690'

describe('NPC 守时韧', () => {
  it('每人都有守时韧记录', () => {
    for (const key of Object.keys(R8D2690)) {
      const v = r8d2690Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2690Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2690)[0]
    const v = r8d2690Of(key)!
    v.text = '污染'
    expect(r8d2690Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2690Of(bad)).toBeNull()
      expect(r8d2690Line(bad)).toBe('')
      expect(r8d2690Level(bad)).toBe(0)
      expect(isR8D2690(bad)).toBe(false)
    }
  })

  it('r8d2690Ids 与表键一致', () => {
    expect(r8d2690Ids()).toEqual(Object.keys(R8D2690))
  })

  it('r8d2690Level / isR8D2690 一致', () => {
    for (const key of Object.keys(R8D2690)) expect(r8d2690Level(key)).toBe(r8d2690Of(key)!.level)
    const hit = Object.keys(R8D2690).find((k) => r8d2690Level(k) >= 5)!
    expect(isR8D2690(hit)).toBe(true)
    expect(isR8D2690('nope')).toBe(false)
  })

  it('r8d2690Line 含文字', () => {
    const key = Object.keys(R8D2690)[0]
    expect(r8d2690Line(key)).toContain(r8d2690Of(key)!.text)
  })
})
