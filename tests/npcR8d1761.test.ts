import { describe, it, expect } from 'vitest'
import { R8D1761, r8d1761Of, r8d1761Line, r8d1761Level, isR8D1761, r8d1761Ids } from '../shared/social/npcR8d1761'

describe('NPC 幽默品', () => {
  it('每人都有幽默品记录', () => {
    for (const key of Object.keys(R8D1761)) {
      const v = r8d1761Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1761Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1761)[0]
    const v = r8d1761Of(key)!
    v.text = '污染'
    expect(r8d1761Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1761Of(bad)).toBeNull()
      expect(r8d1761Line(bad)).toBe('')
      expect(r8d1761Level(bad)).toBe(0)
      expect(isR8D1761(bad)).toBe(false)
    }
  })

  it('r8d1761Ids 与表键一致', () => {
    expect(r8d1761Ids()).toEqual(Object.keys(R8D1761))
  })

  it('r8d1761Level / isR8D1761 一致', () => {
    for (const key of Object.keys(R8D1761)) expect(r8d1761Level(key)).toBe(r8d1761Of(key)!.level)
    const hit = Object.keys(R8D1761).find((k) => r8d1761Level(k) >= 1)!
    expect(isR8D1761(hit)).toBe(true)
    expect(isR8D1761('nope')).toBe(false)
  })

  it('r8d1761Line 含文字', () => {
    const key = Object.keys(R8D1761)[0]
    expect(r8d1761Line(key)).toContain(r8d1761Of(key)!.text)
  })
})
