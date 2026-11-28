import { describe, it, expect } from 'vitest'
import { R8D0263, r8d0263Of, r8d0263Line, r8d0263Level, isR8D0263, r8d0263Ids } from '../shared/social/npcR8d0263'

describe('NPC 风趣性', () => {
  it('每人都有风趣性记录', () => {
    for (const key of Object.keys(R8D0263)) {
      const v = r8d0263Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0263Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0263)[0]
    const v = r8d0263Of(key)!
    v.text = '污染'
    expect(r8d0263Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0263Of(bad)).toBeNull()
      expect(r8d0263Line(bad)).toBe('')
      expect(r8d0263Level(bad)).toBe(0)
      expect(isR8D0263(bad)).toBe(false)
    }
  })

  it('r8d0263Ids 与表键一致', () => {
    expect(r8d0263Ids()).toEqual(Object.keys(R8D0263))
  })

  it('r8d0263Level / isR8D0263 一致', () => {
    for (const key of Object.keys(R8D0263)) expect(r8d0263Level(key)).toBe(r8d0263Of(key)!.level)
    const hit = Object.keys(R8D0263).find((k) => r8d0263Level(k) >= 3)!
    expect(isR8D0263(hit)).toBe(true)
    expect(isR8D0263('nope')).toBe(false)
  })

  it('r8d0263Line 含文字', () => {
    const key = Object.keys(R8D0263)[0]
    expect(r8d0263Line(key)).toContain(r8d0263Of(key)!.text)
  })
})
