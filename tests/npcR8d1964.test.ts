import { describe, it, expect } from 'vitest'
import { R8D1964, r8d1964Of, r8d1964Line, r8d1964Level, isR8D1964, r8d1964Ids } from '../shared/social/npcR8d1964'

describe('NPC 滑稽怀', () => {
  it('每人都有滑稽怀记录', () => {
    for (const key of Object.keys(R8D1964)) {
      const v = r8d1964Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1964Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1964)[0]
    const v = r8d1964Of(key)!
    v.text = '污染'
    expect(r8d1964Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1964Of(bad)).toBeNull()
      expect(r8d1964Line(bad)).toBe('')
      expect(r8d1964Level(bad)).toBe(0)
      expect(isR8D1964(bad)).toBe(false)
    }
  })

  it('r8d1964Ids 与表键一致', () => {
    expect(r8d1964Ids()).toEqual(Object.keys(R8D1964))
  })

  it('r8d1964Level / isR8D1964 一致', () => {
    for (const key of Object.keys(R8D1964)) expect(r8d1964Level(key)).toBe(r8d1964Of(key)!.level)
    const hit = Object.keys(R8D1964).find((k) => r8d1964Level(k) >= 4)!
    expect(isR8D1964(hit)).toBe(true)
    expect(isR8D1964('nope')).toBe(false)
  })

  it('r8d1964Line 含文字', () => {
    const key = Object.keys(R8D1964)[0]
    expect(r8d1964Line(key)).toContain(r8d1964Of(key)!.text)
  })
})
