import { describe, it, expect } from 'vitest'
import { R8D2497, r8d2497Of, r8d2497Line, r8d2497Level, isR8D2497, r8d2497Ids } from '../shared/social/npcR8d2497'

describe('NPC 恒心魄', () => {
  it('每人都有恒心魄记录', () => {
    for (const key of Object.keys(R8D2497)) {
      const v = r8d2497Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2497Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2497)[0]
    const v = r8d2497Of(key)!
    v.text = '污染'
    expect(r8d2497Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2497Of(bad)).toBeNull()
      expect(r8d2497Line(bad)).toBe('')
      expect(r8d2497Level(bad)).toBe(0)
      expect(isR8D2497(bad)).toBe(false)
    }
  })

  it('r8d2497Ids 与表键一致', () => {
    expect(r8d2497Ids()).toEqual(Object.keys(R8D2497))
  })

  it('r8d2497Level / isR8D2497 一致', () => {
    for (const key of Object.keys(R8D2497)) expect(r8d2497Level(key)).toBe(r8d2497Of(key)!.level)
    const hit = Object.keys(R8D2497).find((k) => r8d2497Level(k) >= 2)!
    expect(isR8D2497(hit)).toBe(true)
    expect(isR8D2497('nope')).toBe(false)
  })

  it('r8d2497Line 含文字', () => {
    const key = Object.keys(R8D2497)[0]
    expect(r8d2497Line(key)).toContain(r8d2497Of(key)!.text)
  })
})
