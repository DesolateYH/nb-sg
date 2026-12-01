import { describe, it, expect } from 'vitest'
import { R8D2606, r8d2606Of, r8d2606Line, r8d2606Level, isR8D2606, r8d2606Ids } from '../shared/social/npcR8d2606'

describe('NPC 果敢韧', () => {
  it('每人都有果敢韧记录', () => {
    for (const key of Object.keys(R8D2606)) {
      const v = r8d2606Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2606Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2606)[0]
    const v = r8d2606Of(key)!
    v.text = '污染'
    expect(r8d2606Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2606Of(bad)).toBeNull()
      expect(r8d2606Line(bad)).toBe('')
      expect(r8d2606Level(bad)).toBe(0)
      expect(isR8D2606(bad)).toBe(false)
    }
  })

  it('r8d2606Ids 与表键一致', () => {
    expect(r8d2606Ids()).toEqual(Object.keys(R8D2606))
  })

  it('r8d2606Level / isR8D2606 一致', () => {
    for (const key of Object.keys(R8D2606)) expect(r8d2606Level(key)).toBe(r8d2606Of(key)!.level)
    const hit = Object.keys(R8D2606).find((k) => r8d2606Level(k) >= 1)!
    expect(isR8D2606(hit)).toBe(true)
    expect(isR8D2606('nope')).toBe(false)
  })

  it('r8d2606Line 含文字', () => {
    const key = Object.keys(R8D2606)[0]
    expect(r8d2606Line(key)).toContain(r8d2606Of(key)!.text)
  })
})
