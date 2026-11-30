import { describe, it, expect } from 'vitest'
import { R8D2110, r8d2110Of, r8d2110Line, r8d2110Level, isR8D2110, r8d2110Ids } from '../shared/social/npcR8d2110'

describe('NPC 冷静姿', () => {
  it('每人都有冷静姿记录', () => {
    for (const key of Object.keys(R8D2110)) {
      const v = r8d2110Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2110Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2110)[0]
    const v = r8d2110Of(key)!
    v.text = '污染'
    expect(r8d2110Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2110Of(bad)).toBeNull()
      expect(r8d2110Line(bad)).toBe('')
      expect(r8d2110Level(bad)).toBe(0)
      expect(isR8D2110(bad)).toBe(false)
    }
  })

  it('r8d2110Ids 与表键一致', () => {
    expect(r8d2110Ids()).toEqual(Object.keys(R8D2110))
  })

  it('r8d2110Level / isR8D2110 一致', () => {
    for (const key of Object.keys(R8D2110)) expect(r8d2110Level(key)).toBe(r8d2110Of(key)!.level)
    const hit = Object.keys(R8D2110).find((k) => r8d2110Level(k) >= 5)!
    expect(isR8D2110(hit)).toBe(true)
    expect(isR8D2110('nope')).toBe(false)
  })

  it('r8d2110Line 含文字', () => {
    const key = Object.keys(R8D2110)[0]
    expect(r8d2110Line(key)).toContain(r8d2110Of(key)!.text)
  })
})
