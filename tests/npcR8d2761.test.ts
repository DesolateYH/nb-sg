import { describe, it, expect } from 'vitest'
import { R8D2761, r8d2761Of, r8d2761Line, r8d2761Level, isR8D2761, r8d2761Ids } from '../shared/social/npcR8d2761'

describe('NPC 幽默朗', () => {
  it('每人都有幽默朗记录', () => {
    for (const key of Object.keys(R8D2761)) {
      const v = r8d2761Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2761Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2761)[0]
    const v = r8d2761Of(key)!
    v.text = '污染'
    expect(r8d2761Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2761Of(bad)).toBeNull()
      expect(r8d2761Line(bad)).toBe('')
      expect(r8d2761Level(bad)).toBe(0)
      expect(isR8D2761(bad)).toBe(false)
    }
  })

  it('r8d2761Ids 与表键一致', () => {
    expect(r8d2761Ids()).toEqual(Object.keys(R8D2761))
  })

  it('r8d2761Level / isR8D2761 一致', () => {
    for (const key of Object.keys(R8D2761)) expect(r8d2761Level(key)).toBe(r8d2761Of(key)!.level)
    const hit = Object.keys(R8D2761).find((k) => r8d2761Level(k) >= 1)!
    expect(isR8D2761(hit)).toBe(true)
    expect(isR8D2761('nope')).toBe(false)
  })

  it('r8d2761Line 含文字', () => {
    const key = Object.keys(R8D2761)[0]
    expect(r8d2761Line(key)).toContain(r8d2761Of(key)!.text)
  })
})
