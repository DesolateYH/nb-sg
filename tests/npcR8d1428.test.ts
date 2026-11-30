import { describe, it, expect } from 'vitest'
import { R8D1428, r8d1428Of, r8d1428Line, r8d1428Level, isR8D1428, r8d1428Ids } from '../shared/social/npcR8d1428'

describe('NPC 老实思', () => {
  it('每人都有老实思记录', () => {
    for (const key of Object.keys(R8D1428)) {
      const v = r8d1428Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1428Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1428)[0]
    const v = r8d1428Of(key)!
    v.text = '污染'
    expect(r8d1428Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1428Of(bad)).toBeNull()
      expect(r8d1428Line(bad)).toBe('')
      expect(r8d1428Level(bad)).toBe(0)
      expect(isR8D1428(bad)).toBe(false)
    }
  })

  it('r8d1428Ids 与表键一致', () => {
    expect(r8d1428Ids()).toEqual(Object.keys(R8D1428))
  })

  it('r8d1428Level / isR8D1428 一致', () => {
    for (const key of Object.keys(R8D1428)) expect(r8d1428Level(key)).toBe(r8d1428Of(key)!.level)
    const hit = Object.keys(R8D1428).find((k) => r8d1428Level(k) >= 3)!
    expect(isR8D1428(hit)).toBe(true)
    expect(isR8D1428('nope')).toBe(false)
  })

  it('r8d1428Line 含文字', () => {
    const key = Object.keys(R8D1428)[0]
    expect(r8d1428Line(key)).toContain(r8d1428Of(key)!.text)
  })
})
