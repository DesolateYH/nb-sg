import { describe, it, expect } from 'vitest'
import { R8D0243, r8d0243Of, r8d0243Line, r8d0243Level, isR8D0243, r8d0243Ids } from '../shared/social/npcR8d0243'

describe('NPC 谨慎性', () => {
  it('每人都有谨慎性记录', () => {
    for (const key of Object.keys(R8D0243)) {
      const v = r8d0243Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0243Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0243)[0]
    const v = r8d0243Of(key)!
    v.text = '污染'
    expect(r8d0243Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0243Of(bad)).toBeNull()
      expect(r8d0243Line(bad)).toBe('')
      expect(r8d0243Level(bad)).toBe(0)
      expect(isR8D0243(bad)).toBe(false)
    }
  })

  it('r8d0243Ids 与表键一致', () => {
    expect(r8d0243Ids()).toEqual(Object.keys(R8D0243))
  })

  it('r8d0243Level / isR8D0243 一致', () => {
    for (const key of Object.keys(R8D0243)) expect(r8d0243Level(key)).toBe(r8d0243Of(key)!.level)
    const hit = Object.keys(R8D0243).find((k) => r8d0243Level(k) >= 3)!
    expect(isR8D0243(hit)).toBe(true)
    expect(isR8D0243('nope')).toBe(false)
  })

  it('r8d0243Line 含文字', () => {
    const key = Object.keys(R8D0243)[0]
    expect(r8d0243Line(key)).toContain(r8d0243Of(key)!.text)
  })
})
