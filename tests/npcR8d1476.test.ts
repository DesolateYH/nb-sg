import { describe, it, expect } from 'vitest'
import { R8D1476, r8d1476Of, r8d1476Line, r8d1476Level, isR8D1476, r8d1476Ids } from '../shared/social/npcR8d1476'

describe('NPC 直率思', () => {
  it('每人都有直率思记录', () => {
    for (const key of Object.keys(R8D1476)) {
      const v = r8d1476Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1476Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1476)[0]
    const v = r8d1476Of(key)!
    v.text = '污染'
    expect(r8d1476Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1476Of(bad)).toBeNull()
      expect(r8d1476Line(bad)).toBe('')
      expect(r8d1476Level(bad)).toBe(0)
      expect(isR8D1476(bad)).toBe(false)
    }
  })

  it('r8d1476Ids 与表键一致', () => {
    expect(r8d1476Ids()).toEqual(Object.keys(R8D1476))
  })

  it('r8d1476Level / isR8D1476 一致', () => {
    for (const key of Object.keys(R8D1476)) expect(r8d1476Level(key)).toBe(r8d1476Of(key)!.level)
    const hit = Object.keys(R8D1476).find((k) => r8d1476Level(k) >= 1)!
    expect(isR8D1476(hit)).toBe(true)
    expect(isR8D1476('nope')).toBe(false)
  })

  it('r8d1476Line 含文字', () => {
    const key = Object.keys(R8D1476)[0]
    expect(r8d1476Line(key)).toContain(r8d1476Of(key)!.text)
  })
})
