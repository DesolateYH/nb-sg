import { describe, it, expect } from 'vitest'
import { R8D2476, r8d2476Of, r8d2476Line, r8d2476Level, isR8D2476, r8d2476Ids } from '../shared/social/npcR8d2476'

describe('NPC 直率魄', () => {
  it('每人都有直率魄记录', () => {
    for (const key of Object.keys(R8D2476)) {
      const v = r8d2476Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2476Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2476)[0]
    const v = r8d2476Of(key)!
    v.text = '污染'
    expect(r8d2476Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2476Of(bad)).toBeNull()
      expect(r8d2476Line(bad)).toBe('')
      expect(r8d2476Level(bad)).toBe(0)
      expect(isR8D2476(bad)).toBe(false)
    }
  })

  it('r8d2476Ids 与表键一致', () => {
    expect(r8d2476Ids()).toEqual(Object.keys(R8D2476))
  })

  it('r8d2476Level / isR8D2476 一致', () => {
    for (const key of Object.keys(R8D2476)) expect(r8d2476Level(key)).toBe(r8d2476Of(key)!.level)
    const hit = Object.keys(R8D2476).find((k) => r8d2476Level(k) >= 1)!
    expect(isR8D2476(hit)).toBe(true)
    expect(isR8D2476('nope')).toBe(false)
  })

  it('r8d2476Line 含文字', () => {
    const key = Object.keys(R8D2476)[0]
    expect(r8d2476Line(key)).toContain(r8d2476Of(key)!.text)
  })
})
