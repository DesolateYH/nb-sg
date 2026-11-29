import { describe, it, expect } from 'vitest'
import { R8D0964, r8d0964Of, r8d0964Line, r8d0964Level, isR8D0964, r8d0964Ids } from '../shared/social/npcR8d0964'

describe('NPC 滑稽锋', () => {
  it('每人都有滑稽锋记录', () => {
    for (const key of Object.keys(R8D0964)) {
      const v = r8d0964Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0964Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0964)[0]
    const v = r8d0964Of(key)!
    v.text = '污染'
    expect(r8d0964Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0964Of(bad)).toBeNull()
      expect(r8d0964Line(bad)).toBe('')
      expect(r8d0964Level(bad)).toBe(0)
      expect(isR8D0964(bad)).toBe(false)
    }
  })

  it('r8d0964Ids 与表键一致', () => {
    expect(r8d0964Ids()).toEqual(Object.keys(R8D0964))
  })

  it('r8d0964Level / isR8D0964 一致', () => {
    for (const key of Object.keys(R8D0964)) expect(r8d0964Level(key)).toBe(r8d0964Of(key)!.level)
    const hit = Object.keys(R8D0964).find((k) => r8d0964Level(k) >= 4)!
    expect(isR8D0964(hit)).toBe(true)
    expect(isR8D0964('nope')).toBe(false)
  })

  it('r8d0964Line 含文字', () => {
    const key = Object.keys(R8D0964)[0]
    expect(r8d0964Line(key)).toContain(r8d0964Of(key)!.text)
  })
})
