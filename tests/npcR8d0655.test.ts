import { describe, it, expect } from 'vitest'
import { R8D0655, r8d0655Of, r8d0655Line, r8d0655Level, isR8D0655, r8d0655Ids } from '../shared/social/npcR8d0655'

describe('NPC 侠义韵', () => {
  it('每人都有侠义韵记录', () => {
    for (const key of Object.keys(R8D0655)) {
      const v = r8d0655Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0655Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0655)[0]
    const v = r8d0655Of(key)!
    v.text = '污染'
    expect(r8d0655Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0655Of(bad)).toBeNull()
      expect(r8d0655Line(bad)).toBe('')
      expect(r8d0655Level(bad)).toBe(0)
      expect(isR8D0655(bad)).toBe(false)
    }
  })

  it('r8d0655Ids 与表键一致', () => {
    expect(r8d0655Ids()).toEqual(Object.keys(R8D0655))
  })

  it('r8d0655Level / isR8D0655 一致', () => {
    for (const key of Object.keys(R8D0655)) expect(r8d0655Level(key)).toBe(r8d0655Of(key)!.level)
    const hit = Object.keys(R8D0655).find((k) => r8d0655Level(k) >= 5)!
    expect(isR8D0655(hit)).toBe(true)
    expect(isR8D0655('nope')).toBe(false)
  })

  it('r8d0655Line 含文字', () => {
    const key = Object.keys(R8D0655)[0]
    expect(r8d0655Line(key)).toContain(r8d0655Of(key)!.text)
  })
})
