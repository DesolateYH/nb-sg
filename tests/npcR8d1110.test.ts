import { describe, it, expect } from 'vitest'
import { R8D1110, r8d1110Of, r8d1110Line, r8d1110Level, isR8D1110, r8d1110Ids } from '../shared/social/npcR8d1110'

describe('NPC 冷静情', () => {
  it('每人都有冷静情记录', () => {
    for (const key of Object.keys(R8D1110)) {
      const v = r8d1110Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1110Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1110)[0]
    const v = r8d1110Of(key)!
    v.text = '污染'
    expect(r8d1110Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1110Of(bad)).toBeNull()
      expect(r8d1110Line(bad)).toBe('')
      expect(r8d1110Level(bad)).toBe(0)
      expect(isR8D1110(bad)).toBe(false)
    }
  })

  it('r8d1110Ids 与表键一致', () => {
    expect(r8d1110Ids()).toEqual(Object.keys(R8D1110))
  })

  it('r8d1110Level / isR8D1110 一致', () => {
    for (const key of Object.keys(R8D1110)) expect(r8d1110Level(key)).toBe(r8d1110Of(key)!.level)
    const hit = Object.keys(R8D1110).find((k) => r8d1110Level(k) >= 5)!
    expect(isR8D1110(hit)).toBe(true)
    expect(isR8D1110('nope')).toBe(false)
  })

  it('r8d1110Line 含文字', () => {
    const key = Object.keys(R8D1110)[0]
    expect(r8d1110Line(key)).toContain(r8d1110Of(key)!.text)
  })
})
