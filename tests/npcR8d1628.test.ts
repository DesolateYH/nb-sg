import { describe, it, expect } from 'vitest'
import { R8D1628, r8d1628Of, r8d1628Line, r8d1628Level, isR8D1628, r8d1628Ids } from '../shared/social/npcR8d1628'

describe('NPC 老实识', () => {
  it('每人都有老实识记录', () => {
    for (const key of Object.keys(R8D1628)) {
      const v = r8d1628Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1628Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1628)[0]
    const v = r8d1628Of(key)!
    v.text = '污染'
    expect(r8d1628Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1628Of(bad)).toBeNull()
      expect(r8d1628Line(bad)).toBe('')
      expect(r8d1628Level(bad)).toBe(0)
      expect(isR8D1628(bad)).toBe(false)
    }
  })

  it('r8d1628Ids 与表键一致', () => {
    expect(r8d1628Ids()).toEqual(Object.keys(R8D1628))
  })

  it('r8d1628Level / isR8D1628 一致', () => {
    for (const key of Object.keys(R8D1628)) expect(r8d1628Level(key)).toBe(r8d1628Of(key)!.level)
    const hit = Object.keys(R8D1628).find((k) => r8d1628Level(k) >= 3)!
    expect(isR8D1628(hit)).toBe(true)
    expect(isR8D1628('nope')).toBe(false)
  })

  it('r8d1628Line 含文字', () => {
    const key = Object.keys(R8D1628)[0]
    expect(r8d1628Line(key)).toContain(r8d1628Of(key)!.text)
  })
})
