import { describe, it, expect } from 'vitest'
import { R8D1863, r8d1863Of, r8d1863Line, r8d1863Level, isR8D1863, r8d1863Ids } from '../shared/social/npcR8d1863'

describe('NPC 风趣格', () => {
  it('每人都有风趣格记录', () => {
    for (const key of Object.keys(R8D1863)) {
      const v = r8d1863Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1863Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1863)[0]
    const v = r8d1863Of(key)!
    v.text = '污染'
    expect(r8d1863Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1863Of(bad)).toBeNull()
      expect(r8d1863Line(bad)).toBe('')
      expect(r8d1863Level(bad)).toBe(0)
      expect(isR8D1863(bad)).toBe(false)
    }
  })

  it('r8d1863Ids 与表键一致', () => {
    expect(r8d1863Ids()).toEqual(Object.keys(R8D1863))
  })

  it('r8d1863Level / isR8D1863 一致', () => {
    for (const key of Object.keys(R8D1863)) expect(r8d1863Level(key)).toBe(r8d1863Of(key)!.level)
    const hit = Object.keys(R8D1863).find((k) => r8d1863Level(k) >= 3)!
    expect(isR8D1863(hit)).toBe(true)
    expect(isR8D1863('nope')).toBe(false)
  })

  it('r8d1863Line 含文字', () => {
    const key = Object.keys(R8D1863)[0]
    expect(r8d1863Line(key)).toContain(r8d1863Of(key)!.text)
  })
})
