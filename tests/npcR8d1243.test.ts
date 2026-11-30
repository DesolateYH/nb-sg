import { describe, it, expect } from 'vitest'
import { R8D1243, r8d1243Of, r8d1243Line, r8d1243Level, isR8D1243, r8d1243Ids } from '../shared/social/npcR8d1243'

describe('NPC 谨慎意', () => {
  it('每人都有谨慎意记录', () => {
    for (const key of Object.keys(R8D1243)) {
      const v = r8d1243Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1243Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1243)[0]
    const v = r8d1243Of(key)!
    v.text = '污染'
    expect(r8d1243Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1243Of(bad)).toBeNull()
      expect(r8d1243Line(bad)).toBe('')
      expect(r8d1243Level(bad)).toBe(0)
      expect(isR8D1243(bad)).toBe(false)
    }
  })

  it('r8d1243Ids 与表键一致', () => {
    expect(r8d1243Ids()).toEqual(Object.keys(R8D1243))
  })

  it('r8d1243Level / isR8D1243 一致', () => {
    for (const key of Object.keys(R8D1243)) expect(r8d1243Level(key)).toBe(r8d1243Of(key)!.level)
    const hit = Object.keys(R8D1243).find((k) => r8d1243Level(k) >= 3)!
    expect(isR8D1243(hit)).toBe(true)
    expect(isR8D1243('nope')).toBe(false)
  })

  it('r8d1243Line 含文字', () => {
    const key = Object.keys(R8D1243)[0]
    expect(r8d1243Line(key)).toContain(r8d1243Of(key)!.text)
  })
})
