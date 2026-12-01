import { describe, it, expect } from 'vitest'
import { R8D2243, r8d2243Of, r8d2243Line, r8d2243Level, isR8D2243, r8d2243Ids } from '../shared/social/npcR8d2243'

describe('NPC 谨慎态', () => {
  it('每人都有谨慎态记录', () => {
    for (const key of Object.keys(R8D2243)) {
      const v = r8d2243Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2243Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2243)[0]
    const v = r8d2243Of(key)!
    v.text = '污染'
    expect(r8d2243Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2243Of(bad)).toBeNull()
      expect(r8d2243Line(bad)).toBe('')
      expect(r8d2243Level(bad)).toBe(0)
      expect(isR8D2243(bad)).toBe(false)
    }
  })

  it('r8d2243Ids 与表键一致', () => {
    expect(r8d2243Ids()).toEqual(Object.keys(R8D2243))
  })

  it('r8d2243Level / isR8D2243 一致', () => {
    for (const key of Object.keys(R8D2243)) expect(r8d2243Level(key)).toBe(r8d2243Of(key)!.level)
    const hit = Object.keys(R8D2243).find((k) => r8d2243Level(k) >= 3)!
    expect(isR8D2243(hit)).toBe(true)
    expect(isR8D2243('nope')).toBe(false)
  })

  it('r8d2243Line 含文字', () => {
    const key = Object.keys(R8D2243)[0]
    expect(r8d2243Line(key)).toContain(r8d2243Of(key)!.text)
  })
})
