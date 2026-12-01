import { describe, it, expect } from 'vitest'
import { R8D2168, r8d2168Of, r8d2168Line, r8d2168Level, isR8D2168, r8d2168Ids } from '../shared/social/npcR8d2168'

describe('NPC 勇猛姿', () => {
  it('每人都有勇猛姿记录', () => {
    for (const key of Object.keys(R8D2168)) {
      const v = r8d2168Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2168Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2168)[0]
    const v = r8d2168Of(key)!
    v.text = '污染'
    expect(r8d2168Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2168Of(bad)).toBeNull()
      expect(r8d2168Line(bad)).toBe('')
      expect(r8d2168Level(bad)).toBe(0)
      expect(isR8D2168(bad)).toBe(false)
    }
  })

  it('r8d2168Ids 与表键一致', () => {
    expect(r8d2168Ids()).toEqual(Object.keys(R8D2168))
  })

  it('r8d2168Level / isR8D2168 一致', () => {
    for (const key of Object.keys(R8D2168)) expect(r8d2168Level(key)).toBe(r8d2168Of(key)!.level)
    const hit = Object.keys(R8D2168).find((k) => r8d2168Level(k) >= 3)!
    expect(isR8D2168(hit)).toBe(true)
    expect(isR8D2168('nope')).toBe(false)
  })

  it('r8d2168Line 含文字', () => {
    const key = Object.keys(R8D2168)[0]
    expect(r8d2168Line(key)).toContain(r8d2168Of(key)!.text)
  })
})
