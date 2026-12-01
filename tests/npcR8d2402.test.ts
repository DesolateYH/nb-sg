import { describe, it, expect } from 'vitest'
import { R8D2402, r8d2402Of, r8d2402Line, r8d2402Level, isR8D2402, r8d2402Ids } from '../shared/social/npcR8d2402'

describe('NPC 睿智魄', () => {
  it('每人都有睿智魄记录', () => {
    for (const key of Object.keys(R8D2402)) {
      const v = r8d2402Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2402Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2402)[0]
    const v = r8d2402Of(key)!
    v.text = '污染'
    expect(r8d2402Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2402Of(bad)).toBeNull()
      expect(r8d2402Line(bad)).toBe('')
      expect(r8d2402Level(bad)).toBe(0)
      expect(isR8D2402(bad)).toBe(false)
    }
  })

  it('r8d2402Ids 与表键一致', () => {
    expect(r8d2402Ids()).toEqual(Object.keys(R8D2402))
  })

  it('r8d2402Level / isR8D2402 一致', () => {
    for (const key of Object.keys(R8D2402)) expect(r8d2402Level(key)).toBe(r8d2402Of(key)!.level)
    const hit = Object.keys(R8D2402).find((k) => r8d2402Level(k) >= 2)!
    expect(isR8D2402(hit)).toBe(true)
    expect(isR8D2402('nope')).toBe(false)
  })

  it('r8d2402Line 含文字', () => {
    const key = Object.keys(R8D2402)[0]
    expect(r8d2402Line(key)).toContain(r8d2402Of(key)!.text)
  })
})
