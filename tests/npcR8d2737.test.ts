import { describe, it, expect } from 'vitest'
import { R8D2737, r8d2737Of, r8d2737Line, r8d2737Level, isR8D2737, r8d2737Ids } from '../shared/social/npcR8d2737'

describe('NPC 宽容朗', () => {
  it('每人都有宽容朗记录', () => {
    for (const key of Object.keys(R8D2737)) {
      const v = r8d2737Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2737Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2737)[0]
    const v = r8d2737Of(key)!
    v.text = '污染'
    expect(r8d2737Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2737Of(bad)).toBeNull()
      expect(r8d2737Line(bad)).toBe('')
      expect(r8d2737Level(bad)).toBe(0)
      expect(isR8D2737(bad)).toBe(false)
    }
  })

  it('r8d2737Ids 与表键一致', () => {
    expect(r8d2737Ids()).toEqual(Object.keys(R8D2737))
  })

  it('r8d2737Level / isR8D2737 一致', () => {
    for (const key of Object.keys(R8D2737)) expect(r8d2737Level(key)).toBe(r8d2737Of(key)!.level)
    const hit = Object.keys(R8D2737).find((k) => r8d2737Level(k) >= 2)!
    expect(isR8D2737(hit)).toBe(true)
    expect(isR8D2737('nope')).toBe(false)
  })

  it('r8d2737Line 含文字', () => {
    const key = Object.keys(R8D2737)[0]
    expect(r8d2737Line(key)).toContain(r8d2737Of(key)!.text)
  })
})
