import { describe, it, expect } from 'vitest'
import { R8D0863, r8d0863Of, r8d0863Line, r8d0863Level, isR8D0863, r8d0863Ids } from '../shared/social/npcR8d0863'

describe('NPC 风趣胆', () => {
  it('每人都有风趣胆记录', () => {
    for (const key of Object.keys(R8D0863)) {
      const v = r8d0863Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0863Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0863)[0]
    const v = r8d0863Of(key)!
    v.text = '污染'
    expect(r8d0863Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0863Of(bad)).toBeNull()
      expect(r8d0863Line(bad)).toBe('')
      expect(r8d0863Level(bad)).toBe(0)
      expect(isR8D0863(bad)).toBe(false)
    }
  })

  it('r8d0863Ids 与表键一致', () => {
    expect(r8d0863Ids()).toEqual(Object.keys(R8D0863))
  })

  it('r8d0863Level / isR8D0863 一致', () => {
    for (const key of Object.keys(R8D0863)) expect(r8d0863Level(key)).toBe(r8d0863Of(key)!.level)
    const hit = Object.keys(R8D0863).find((k) => r8d0863Level(k) >= 3)!
    expect(isR8D0863(hit)).toBe(true)
    expect(isR8D0863('nope')).toBe(false)
  })

  it('r8d0863Line 含文字', () => {
    const key = Object.keys(R8D0863)[0]
    expect(r8d0863Line(key)).toContain(r8d0863Of(key)!.text)
  })
})
