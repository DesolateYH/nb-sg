import { describe, it, expect } from 'vitest'
import { R8D1127, r8d1127Of, r8d1127Line, r8d1127Level, isR8D1127, r8d1127Ids } from '../shared/social/npcR8d1127'

describe('NPC 稳重情', () => {
  it('每人都有稳重情记录', () => {
    for (const key of Object.keys(R8D1127)) {
      const v = r8d1127Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1127Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1127)[0]
    const v = r8d1127Of(key)!
    v.text = '污染'
    expect(r8d1127Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1127Of(bad)).toBeNull()
      expect(r8d1127Line(bad)).toBe('')
      expect(r8d1127Level(bad)).toBe(0)
      expect(isR8D1127(bad)).toBe(false)
    }
  })

  it('r8d1127Ids 与表键一致', () => {
    expect(r8d1127Ids()).toEqual(Object.keys(R8D1127))
  })

  it('r8d1127Level / isR8D1127 一致', () => {
    for (const key of Object.keys(R8D1127)) expect(r8d1127Level(key)).toBe(r8d1127Of(key)!.level)
    const hit = Object.keys(R8D1127).find((k) => r8d1127Level(k) >= 2)!
    expect(isR8D1127(hit)).toBe(true)
    expect(isR8D1127('nope')).toBe(false)
  })

  it('r8d1127Line 含文字', () => {
    const key = Object.keys(R8D1127)[0]
    expect(r8d1127Line(key)).toContain(r8d1127Of(key)!.text)
  })
})
