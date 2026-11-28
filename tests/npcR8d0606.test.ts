import { describe, it, expect } from 'vitest'
import { R8D0606, r8d0606Of, r8d0606Line, r8d0606Level, isR8D0606, r8d0606Ids } from '../shared/social/npcR8d0606'

describe('NPC 果敢韵', () => {
  it('每人都有果敢韵记录', () => {
    for (const key of Object.keys(R8D0606)) {
      const v = r8d0606Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0606Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0606)[0]
    const v = r8d0606Of(key)!
    v.text = '污染'
    expect(r8d0606Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0606Of(bad)).toBeNull()
      expect(r8d0606Line(bad)).toBe('')
      expect(r8d0606Level(bad)).toBe(0)
      expect(isR8D0606(bad)).toBe(false)
    }
  })

  it('r8d0606Ids 与表键一致', () => {
    expect(r8d0606Ids()).toEqual(Object.keys(R8D0606))
  })

  it('r8d0606Level / isR8D0606 一致', () => {
    for (const key of Object.keys(R8D0606)) expect(r8d0606Level(key)).toBe(r8d0606Of(key)!.level)
    const hit = Object.keys(R8D0606).find((k) => r8d0606Level(k) >= 1)!
    expect(isR8D0606(hit)).toBe(true)
    expect(isR8D0606('nope')).toBe(false)
  })

  it('r8d0606Line 含文字', () => {
    const key = Object.keys(R8D0606)[0]
    expect(r8d0606Line(key)).toContain(r8d0606Of(key)!.text)
  })
})
