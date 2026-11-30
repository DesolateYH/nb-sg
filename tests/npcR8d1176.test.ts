import { describe, it, expect } from 'vitest'
import { R8D1176, r8d1176Of, r8d1176Line, r8d1176Level, isR8D1176, r8d1176Ids } from '../shared/social/npcR8d1176'

describe('NPC 直率情', () => {
  it('每人都有直率情记录', () => {
    for (const key of Object.keys(R8D1176)) {
      const v = r8d1176Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1176Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1176)[0]
    const v = r8d1176Of(key)!
    v.text = '污染'
    expect(r8d1176Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1176Of(bad)).toBeNull()
      expect(r8d1176Line(bad)).toBe('')
      expect(r8d1176Level(bad)).toBe(0)
      expect(isR8D1176(bad)).toBe(false)
    }
  })

  it('r8d1176Ids 与表键一致', () => {
    expect(r8d1176Ids()).toEqual(Object.keys(R8D1176))
  })

  it('r8d1176Level / isR8D1176 一致', () => {
    for (const key of Object.keys(R8D1176)) expect(r8d1176Level(key)).toBe(r8d1176Of(key)!.level)
    const hit = Object.keys(R8D1176).find((k) => r8d1176Level(k) >= 1)!
    expect(isR8D1176(hit)).toBe(true)
    expect(isR8D1176('nope')).toBe(false)
  })

  it('r8d1176Line 含文字', () => {
    const key = Object.keys(R8D1176)[0]
    expect(r8d1176Line(key)).toContain(r8d1176Of(key)!.text)
  })
})
