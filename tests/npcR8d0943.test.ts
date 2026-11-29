import { describe, it, expect } from 'vitest'
import { R8D0943, r8d0943Of, r8d0943Line, r8d0943Level, isR8D0943, r8d0943Ids } from '../shared/social/npcR8d0943'

describe('NPC 谨慎锋', () => {
  it('每人都有谨慎锋记录', () => {
    for (const key of Object.keys(R8D0943)) {
      const v = r8d0943Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0943Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0943)[0]
    const v = r8d0943Of(key)!
    v.text = '污染'
    expect(r8d0943Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0943Of(bad)).toBeNull()
      expect(r8d0943Line(bad)).toBe('')
      expect(r8d0943Level(bad)).toBe(0)
      expect(isR8D0943(bad)).toBe(false)
    }
  })

  it('r8d0943Ids 与表键一致', () => {
    expect(r8d0943Ids()).toEqual(Object.keys(R8D0943))
  })

  it('r8d0943Level / isR8D0943 一致', () => {
    for (const key of Object.keys(R8D0943)) expect(r8d0943Level(key)).toBe(r8d0943Of(key)!.level)
    const hit = Object.keys(R8D0943).find((k) => r8d0943Level(k) >= 3)!
    expect(isR8D0943(hit)).toBe(true)
    expect(isR8D0943('nope')).toBe(false)
  })

  it('r8d0943Line 含文字', () => {
    const key = Object.keys(R8D0943)[0]
    expect(r8d0943Line(key)).toContain(r8d0943Of(key)!.text)
  })
})
