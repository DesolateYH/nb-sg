import { describe, it, expect } from 'vitest'
import { R8D2555, r8d2555Of, r8d2555Line, r8d2555Level, isR8D2555, r8d2555Ids } from '../shared/social/npcR8d2555'

describe('NPC 侠义锐', () => {
  it('每人都有侠义锐记录', () => {
    for (const key of Object.keys(R8D2555)) {
      const v = r8d2555Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2555Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2555)[0]
    const v = r8d2555Of(key)!
    v.text = '污染'
    expect(r8d2555Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2555Of(bad)).toBeNull()
      expect(r8d2555Line(bad)).toBe('')
      expect(r8d2555Level(bad)).toBe(0)
      expect(isR8D2555(bad)).toBe(false)
    }
  })

  it('r8d2555Ids 与表键一致', () => {
    expect(r8d2555Ids()).toEqual(Object.keys(R8D2555))
  })

  it('r8d2555Level / isR8D2555 一致', () => {
    for (const key of Object.keys(R8D2555)) expect(r8d2555Level(key)).toBe(r8d2555Of(key)!.level)
    const hit = Object.keys(R8D2555).find((k) => r8d2555Level(k) >= 5)!
    expect(isR8D2555(hit)).toBe(true)
    expect(isR8D2555('nope')).toBe(false)
  })

  it('r8d2555Line 含文字', () => {
    const key = Object.keys(R8D2555)[0]
    expect(r8d2555Line(key)).toContain(r8d2555Of(key)!.text)
  })
})
