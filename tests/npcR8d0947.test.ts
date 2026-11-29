import { describe, it, expect } from 'vitest'
import { R8D0947, r8d0947Of, r8d0947Line, r8d0947Level, isR8D0947, r8d0947Ids } from '../shared/social/npcR8d0947'

describe('NPC 精明锋', () => {
  it('每人都有精明锋记录', () => {
    for (const key of Object.keys(R8D0947)) {
      const v = r8d0947Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0947Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0947)[0]
    const v = r8d0947Of(key)!
    v.text = '污染'
    expect(r8d0947Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0947Of(bad)).toBeNull()
      expect(r8d0947Line(bad)).toBe('')
      expect(r8d0947Level(bad)).toBe(0)
      expect(isR8D0947(bad)).toBe(false)
    }
  })

  it('r8d0947Ids 与表键一致', () => {
    expect(r8d0947Ids()).toEqual(Object.keys(R8D0947))
  })

  it('r8d0947Level / isR8D0947 一致', () => {
    for (const key of Object.keys(R8D0947)) expect(r8d0947Level(key)).toBe(r8d0947Of(key)!.level)
    const hit = Object.keys(R8D0947).find((k) => r8d0947Level(k) >= 2)!
    expect(isR8D0947(hit)).toBe(true)
    expect(isR8D0947('nope')).toBe(false)
  })

  it('r8d0947Line 含文字', () => {
    const key = Object.keys(R8D0947)[0]
    expect(r8d0947Line(key)).toContain(r8d0947Of(key)!.text)
  })
})
