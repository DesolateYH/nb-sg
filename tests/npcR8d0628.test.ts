import { describe, it, expect } from 'vitest'
import { R8D0628, r8d0628Of, r8d0628Line, r8d0628Level, isR8D0628, r8d0628Ids } from '../shared/social/npcR8d0628'

describe('NPC 老实韵', () => {
  it('每人都有老实韵记录', () => {
    for (const key of Object.keys(R8D0628)) {
      const v = r8d0628Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0628Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0628)[0]
    const v = r8d0628Of(key)!
    v.text = '污染'
    expect(r8d0628Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0628Of(bad)).toBeNull()
      expect(r8d0628Line(bad)).toBe('')
      expect(r8d0628Level(bad)).toBe(0)
      expect(isR8D0628(bad)).toBe(false)
    }
  })

  it('r8d0628Ids 与表键一致', () => {
    expect(r8d0628Ids()).toEqual(Object.keys(R8D0628))
  })

  it('r8d0628Level / isR8D0628 一致', () => {
    for (const key of Object.keys(R8D0628)) expect(r8d0628Level(key)).toBe(r8d0628Of(key)!.level)
    const hit = Object.keys(R8D0628).find((k) => r8d0628Level(k) >= 3)!
    expect(isR8D0628(hit)).toBe(true)
    expect(isR8D0628('nope')).toBe(false)
  })

  it('r8d0628Line 含文字', () => {
    const key = Object.keys(R8D0628)[0]
    expect(r8d0628Line(key)).toContain(r8d0628Of(key)!.text)
  })
})
