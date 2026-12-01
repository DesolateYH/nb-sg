import { describe, it, expect } from 'vitest'
import { R8D2863, r8d2863Of, r8d2863Line, r8d2863Level, isR8D2863, r8d2863Ids } from '../shared/social/npcR8d2863'

describe('NPC 风趣肃', () => {
  it('每人都有风趣肃记录', () => {
    for (const key of Object.keys(R8D2863)) {
      const v = r8d2863Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2863Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2863)[0]
    const v = r8d2863Of(key)!
    v.text = '污染'
    expect(r8d2863Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2863Of(bad)).toBeNull()
      expect(r8d2863Line(bad)).toBe('')
      expect(r8d2863Level(bad)).toBe(0)
      expect(isR8D2863(bad)).toBe(false)
    }
  })

  it('r8d2863Ids 与表键一致', () => {
    expect(r8d2863Ids()).toEqual(Object.keys(R8D2863))
  })

  it('r8d2863Level / isR8D2863 一致', () => {
    for (const key of Object.keys(R8D2863)) expect(r8d2863Level(key)).toBe(r8d2863Of(key)!.level)
    const hit = Object.keys(R8D2863).find((k) => r8d2863Level(k) >= 3)!
    expect(isR8D2863(hit)).toBe(true)
    expect(isR8D2863('nope')).toBe(false)
  })

  it('r8d2863Line 含文字', () => {
    const key = Object.keys(R8D2863)[0]
    expect(r8d2863Line(key)).toContain(r8d2863Of(key)!.text)
  })
})
