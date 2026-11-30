import { describe, it, expect } from 'vitest'
import { R8D1789, r8d1789Of, r8d1789Line, r8d1789Level, isR8D1789, r8d1789Ids } from '../shared/social/npcR8d1789'

describe('NPC 守信品', () => {
  it('每人都有守信品记录', () => {
    for (const key of Object.keys(R8D1789)) {
      const v = r8d1789Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1789Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1789)[0]
    const v = r8d1789Of(key)!
    v.text = '污染'
    expect(r8d1789Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1789Of(bad)).toBeNull()
      expect(r8d1789Line(bad)).toBe('')
      expect(r8d1789Level(bad)).toBe(0)
      expect(isR8D1789(bad)).toBe(false)
    }
  })

  it('r8d1789Ids 与表键一致', () => {
    expect(r8d1789Ids()).toEqual(Object.keys(R8D1789))
  })

  it('r8d1789Level / isR8D1789 一致', () => {
    for (const key of Object.keys(R8D1789)) expect(r8d1789Level(key)).toBe(r8d1789Of(key)!.level)
    const hit = Object.keys(R8D1789).find((k) => r8d1789Level(k) >= 4)!
    expect(isR8D1789(hit)).toBe(true)
    expect(isR8D1789('nope')).toBe(false)
  })

  it('r8d1789Line 含文字', () => {
    const key = Object.keys(R8D1789)[0]
    expect(r8d1789Line(key)).toContain(r8d1789Of(key)!.text)
  })
})
