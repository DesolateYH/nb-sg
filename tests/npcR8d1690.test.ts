import { describe, it, expect } from 'vitest'
import { R8D1690, r8d1690Of, r8d1690Line, r8d1690Level, isR8D1690, r8d1690Ids } from '../shared/social/npcR8d1690'

describe('NPC 守时识', () => {
  it('每人都有守时识记录', () => {
    for (const key of Object.keys(R8D1690)) {
      const v = r8d1690Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1690Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1690)[0]
    const v = r8d1690Of(key)!
    v.text = '污染'
    expect(r8d1690Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1690Of(bad)).toBeNull()
      expect(r8d1690Line(bad)).toBe('')
      expect(r8d1690Level(bad)).toBe(0)
      expect(isR8D1690(bad)).toBe(false)
    }
  })

  it('r8d1690Ids 与表键一致', () => {
    expect(r8d1690Ids()).toEqual(Object.keys(R8D1690))
  })

  it('r8d1690Level / isR8D1690 一致', () => {
    for (const key of Object.keys(R8D1690)) expect(r8d1690Level(key)).toBe(r8d1690Of(key)!.level)
    const hit = Object.keys(R8D1690).find((k) => r8d1690Level(k) >= 5)!
    expect(isR8D1690(hit)).toBe(true)
    expect(isR8D1690('nope')).toBe(false)
  })

  it('r8d1690Line 含文字', () => {
    const key = Object.keys(R8D1690)[0]
    expect(r8d1690Line(key)).toContain(r8d1690Of(key)!.text)
  })
})
