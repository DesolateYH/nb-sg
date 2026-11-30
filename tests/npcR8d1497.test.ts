import { describe, it, expect } from 'vitest'
import { R8D1497, r8d1497Of, r8d1497Line, r8d1497Level, isR8D1497, r8d1497Ids } from '../shared/social/npcR8d1497'

describe('NPC 恒心思', () => {
  it('每人都有恒心思记录', () => {
    for (const key of Object.keys(R8D1497)) {
      const v = r8d1497Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1497Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1497)[0]
    const v = r8d1497Of(key)!
    v.text = '污染'
    expect(r8d1497Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1497Of(bad)).toBeNull()
      expect(r8d1497Line(bad)).toBe('')
      expect(r8d1497Level(bad)).toBe(0)
      expect(isR8D1497(bad)).toBe(false)
    }
  })

  it('r8d1497Ids 与表键一致', () => {
    expect(r8d1497Ids()).toEqual(Object.keys(R8D1497))
  })

  it('r8d1497Level / isR8D1497 一致', () => {
    for (const key of Object.keys(R8D1497)) expect(r8d1497Level(key)).toBe(r8d1497Of(key)!.level)
    const hit = Object.keys(R8D1497).find((k) => r8d1497Level(k) >= 2)!
    expect(isR8D1497(hit)).toBe(true)
    expect(isR8D1497('nope')).toBe(false)
  })

  it('r8d1497Line 含文字', () => {
    const key = Object.keys(R8D1497)[0]
    expect(r8d1497Line(key)).toContain(r8d1497Of(key)!.text)
  })
})
