import { describe, it, expect } from 'vitest'
import { R8D1168, r8d1168Of, r8d1168Line, r8d1168Level, isR8D1168, r8d1168Ids } from '../shared/social/npcR8d1168'

describe('NPC 勇猛情', () => {
  it('每人都有勇猛情记录', () => {
    for (const key of Object.keys(R8D1168)) {
      const v = r8d1168Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1168Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1168)[0]
    const v = r8d1168Of(key)!
    v.text = '污染'
    expect(r8d1168Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1168Of(bad)).toBeNull()
      expect(r8d1168Line(bad)).toBe('')
      expect(r8d1168Level(bad)).toBe(0)
      expect(isR8D1168(bad)).toBe(false)
    }
  })

  it('r8d1168Ids 与表键一致', () => {
    expect(r8d1168Ids()).toEqual(Object.keys(R8D1168))
  })

  it('r8d1168Level / isR8D1168 一致', () => {
    for (const key of Object.keys(R8D1168)) expect(r8d1168Level(key)).toBe(r8d1168Of(key)!.level)
    const hit = Object.keys(R8D1168).find((k) => r8d1168Level(k) >= 3)!
    expect(isR8D1168(hit)).toBe(true)
    expect(isR8D1168('nope')).toBe(false)
  })

  it('r8d1168Line 含文字', () => {
    const key = Object.keys(R8D1168)[0]
    expect(r8d1168Line(key)).toContain(r8d1168Of(key)!.text)
  })
})
