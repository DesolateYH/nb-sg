import { describe, it, expect } from 'vitest'
import { R8D1263, r8d1263Of, r8d1263Line, r8d1263Level, isR8D1263, r8d1263Ids } from '../shared/social/npcR8d1263'

describe('NPC 风趣意', () => {
  it('每人都有风趣意记录', () => {
    for (const key of Object.keys(R8D1263)) {
      const v = r8d1263Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1263Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1263)[0]
    const v = r8d1263Of(key)!
    v.text = '污染'
    expect(r8d1263Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1263Of(bad)).toBeNull()
      expect(r8d1263Line(bad)).toBe('')
      expect(r8d1263Level(bad)).toBe(0)
      expect(isR8D1263(bad)).toBe(false)
    }
  })

  it('r8d1263Ids 与表键一致', () => {
    expect(r8d1263Ids()).toEqual(Object.keys(R8D1263))
  })

  it('r8d1263Level / isR8D1263 一致', () => {
    for (const key of Object.keys(R8D1263)) expect(r8d1263Level(key)).toBe(r8d1263Of(key)!.level)
    const hit = Object.keys(R8D1263).find((k) => r8d1263Level(k) >= 3)!
    expect(isR8D1263(hit)).toBe(true)
    expect(isR8D1263('nope')).toBe(false)
  })

  it('r8d1263Line 含文字', () => {
    const key = Object.keys(R8D1263)[0]
    expect(r8d1263Line(key)).toContain(r8d1263Of(key)!.text)
  })
})
