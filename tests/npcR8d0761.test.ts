import { describe, it, expect } from 'vitest'
import { R8D0761, r8d0761Of, r8d0761Line, r8d0761Level, isR8D0761, r8d0761Ids } from '../shared/social/npcR8d0761'

describe('NPC 幽默骨', () => {
  it('每人都有幽默骨记录', () => {
    for (const key of Object.keys(R8D0761)) {
      const v = r8d0761Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0761Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0761)[0]
    const v = r8d0761Of(key)!
    v.text = '污染'
    expect(r8d0761Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0761Of(bad)).toBeNull()
      expect(r8d0761Line(bad)).toBe('')
      expect(r8d0761Level(bad)).toBe(0)
      expect(isR8D0761(bad)).toBe(false)
    }
  })

  it('r8d0761Ids 与表键一致', () => {
    expect(r8d0761Ids()).toEqual(Object.keys(R8D0761))
  })

  it('r8d0761Level / isR8D0761 一致', () => {
    for (const key of Object.keys(R8D0761)) expect(r8d0761Level(key)).toBe(r8d0761Of(key)!.level)
    const hit = Object.keys(R8D0761).find((k) => r8d0761Level(k) >= 1)!
    expect(isR8D0761(hit)).toBe(true)
    expect(isR8D0761('nope')).toBe(false)
  })

  it('r8d0761Line 含文字', () => {
    const key = Object.keys(R8D0761)[0]
    expect(r8d0761Line(key)).toContain(r8d0761Of(key)!.text)
  })
})
