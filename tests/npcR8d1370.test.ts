import { describe, it, expect } from 'vitest'
import { R8D1370, r8d1370Of, r8d1370Line, r8d1370Level, isR8D1370, r8d1370Ids } from '../shared/social/npcR8d1370'

describe('NPC 无畏念', () => {
  it('每人都有无畏念记录', () => {
    for (const key of Object.keys(R8D1370)) {
      const v = r8d1370Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1370Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1370)[0]
    const v = r8d1370Of(key)!
    v.text = '污染'
    expect(r8d1370Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1370Of(bad)).toBeNull()
      expect(r8d1370Line(bad)).toBe('')
      expect(r8d1370Level(bad)).toBe(0)
      expect(isR8D1370(bad)).toBe(false)
    }
  })

  it('r8d1370Ids 与表键一致', () => {
    expect(r8d1370Ids()).toEqual(Object.keys(R8D1370))
  })

  it('r8d1370Level / isR8D1370 一致', () => {
    for (const key of Object.keys(R8D1370)) expect(r8d1370Level(key)).toBe(r8d1370Of(key)!.level)
    const hit = Object.keys(R8D1370).find((k) => r8d1370Level(k) >= 5)!
    expect(isR8D1370(hit)).toBe(true)
    expect(isR8D1370('nope')).toBe(false)
  })

  it('r8d1370Line 含文字', () => {
    const key = Object.keys(R8D1370)[0]
    expect(r8d1370Line(key)).toContain(r8d1370Of(key)!.text)
  })
})
