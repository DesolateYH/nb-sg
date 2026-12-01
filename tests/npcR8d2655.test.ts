import { describe, it, expect } from 'vitest'
import { R8D2655, r8d2655Of, r8d2655Line, r8d2655Level, isR8D2655, r8d2655Ids } from '../shared/social/npcR8d2655'

describe('NPC 侠义韧', () => {
  it('每人都有侠义韧记录', () => {
    for (const key of Object.keys(R8D2655)) {
      const v = r8d2655Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2655Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2655)[0]
    const v = r8d2655Of(key)!
    v.text = '污染'
    expect(r8d2655Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2655Of(bad)).toBeNull()
      expect(r8d2655Line(bad)).toBe('')
      expect(r8d2655Level(bad)).toBe(0)
      expect(isR8D2655(bad)).toBe(false)
    }
  })

  it('r8d2655Ids 与表键一致', () => {
    expect(r8d2655Ids()).toEqual(Object.keys(R8D2655))
  })

  it('r8d2655Level / isR8D2655 一致', () => {
    for (const key of Object.keys(R8D2655)) expect(r8d2655Level(key)).toBe(r8d2655Of(key)!.level)
    const hit = Object.keys(R8D2655).find((k) => r8d2655Level(k) >= 5)!
    expect(isR8D2655(hit)).toBe(true)
    expect(isR8D2655('nope')).toBe(false)
  })

  it('r8d2655Line 含文字', () => {
    const key = Object.keys(R8D2655)[0]
    expect(r8d2655Line(key)).toContain(r8d2655Of(key)!.text)
  })
})
