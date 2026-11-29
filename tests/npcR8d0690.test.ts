import { describe, it, expect } from 'vitest'
import { R8D0690, r8d0690Of, r8d0690Line, r8d0690Level, isR8D0690, r8d0690Ids } from '../shared/social/npcR8d0690'

describe('NPC 守时韵', () => {
  it('每人都有守时韵记录', () => {
    for (const key of Object.keys(R8D0690)) {
      const v = r8d0690Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0690Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0690)[0]
    const v = r8d0690Of(key)!
    v.text = '污染'
    expect(r8d0690Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0690Of(bad)).toBeNull()
      expect(r8d0690Line(bad)).toBe('')
      expect(r8d0690Level(bad)).toBe(0)
      expect(isR8D0690(bad)).toBe(false)
    }
  })

  it('r8d0690Ids 与表键一致', () => {
    expect(r8d0690Ids()).toEqual(Object.keys(R8D0690))
  })

  it('r8d0690Level / isR8D0690 一致', () => {
    for (const key of Object.keys(R8D0690)) expect(r8d0690Level(key)).toBe(r8d0690Of(key)!.level)
    const hit = Object.keys(R8D0690).find((k) => r8d0690Level(k) >= 5)!
    expect(isR8D0690(hit)).toBe(true)
    expect(isR8D0690('nope')).toBe(false)
  })

  it('r8d0690Line 含文字', () => {
    const key = Object.keys(R8D0690)[0]
    expect(r8d0690Line(key)).toContain(r8d0690Of(key)!.text)
  })
})
