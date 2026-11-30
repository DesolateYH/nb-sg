import { describe, it, expect } from 'vitest'
import { R8D1655, r8d1655Of, r8d1655Line, r8d1655Level, isR8D1655, r8d1655Ids } from '../shared/social/npcR8d1655'

describe('NPC 侠义识', () => {
  it('每人都有侠义识记录', () => {
    for (const key of Object.keys(R8D1655)) {
      const v = r8d1655Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1655Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1655)[0]
    const v = r8d1655Of(key)!
    v.text = '污染'
    expect(r8d1655Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1655Of(bad)).toBeNull()
      expect(r8d1655Line(bad)).toBe('')
      expect(r8d1655Level(bad)).toBe(0)
      expect(isR8D1655(bad)).toBe(false)
    }
  })

  it('r8d1655Ids 与表键一致', () => {
    expect(r8d1655Ids()).toEqual(Object.keys(R8D1655))
  })

  it('r8d1655Level / isR8D1655 一致', () => {
    for (const key of Object.keys(R8D1655)) expect(r8d1655Level(key)).toBe(r8d1655Of(key)!.level)
    const hit = Object.keys(R8D1655).find((k) => r8d1655Level(k) >= 5)!
    expect(isR8D1655(hit)).toBe(true)
    expect(isR8D1655('nope')).toBe(false)
  })

  it('r8d1655Line 含文字', () => {
    const key = Object.keys(R8D1655)[0]
    expect(r8d1655Line(key)).toContain(r8d1655Of(key)!.text)
  })
})
