import { describe, it, expect } from 'vitest'
import { R8D1498, r8d1498Of, r8d1498Line, r8d1498Level, isR8D1498, r8d1498Ids } from '../shared/social/npcR8d1498'

describe('NPC 毅力思', () => {
  it('每人都有毅力思记录', () => {
    for (const key of Object.keys(R8D1498)) {
      const v = r8d1498Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1498Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1498)[0]
    const v = r8d1498Of(key)!
    v.text = '污染'
    expect(r8d1498Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1498Of(bad)).toBeNull()
      expect(r8d1498Line(bad)).toBe('')
      expect(r8d1498Level(bad)).toBe(0)
      expect(isR8D1498(bad)).toBe(false)
    }
  })

  it('r8d1498Ids 与表键一致', () => {
    expect(r8d1498Ids()).toEqual(Object.keys(R8D1498))
  })

  it('r8d1498Level / isR8D1498 一致', () => {
    for (const key of Object.keys(R8D1498)) expect(r8d1498Level(key)).toBe(r8d1498Of(key)!.level)
    const hit = Object.keys(R8D1498).find((k) => r8d1498Level(k) >= 3)!
    expect(isR8D1498(hit)).toBe(true)
    expect(isR8D1498('nope')).toBe(false)
  })

  it('r8d1498Line 含文字', () => {
    const key = Object.keys(R8D1498)[0]
    expect(r8d1498Line(key)).toContain(r8d1498Of(key)!.text)
  })
})
