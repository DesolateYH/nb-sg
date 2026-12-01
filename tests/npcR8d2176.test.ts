import { describe, it, expect } from 'vitest'
import { R8D2176, r8d2176Of, r8d2176Line, r8d2176Level, isR8D2176, r8d2176Ids } from '../shared/social/npcR8d2176'

describe('NPC 直率姿', () => {
  it('每人都有直率姿记录', () => {
    for (const key of Object.keys(R8D2176)) {
      const v = r8d2176Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2176Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2176)[0]
    const v = r8d2176Of(key)!
    v.text = '污染'
    expect(r8d2176Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2176Of(bad)).toBeNull()
      expect(r8d2176Line(bad)).toBe('')
      expect(r8d2176Level(bad)).toBe(0)
      expect(isR8D2176(bad)).toBe(false)
    }
  })

  it('r8d2176Ids 与表键一致', () => {
    expect(r8d2176Ids()).toEqual(Object.keys(R8D2176))
  })

  it('r8d2176Level / isR8D2176 一致', () => {
    for (const key of Object.keys(R8D2176)) expect(r8d2176Level(key)).toBe(r8d2176Of(key)!.level)
    const hit = Object.keys(R8D2176).find((k) => r8d2176Level(k) >= 1)!
    expect(isR8D2176(hit)).toBe(true)
    expect(isR8D2176('nope')).toBe(false)
  })

  it('r8d2176Line 含文字', () => {
    const key = Object.keys(R8D2176)[0]
    expect(r8d2176Line(key)).toContain(r8d2176Of(key)!.text)
  })
})
