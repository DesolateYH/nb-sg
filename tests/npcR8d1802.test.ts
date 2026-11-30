import { describe, it, expect } from 'vitest'
import { R8D1802, r8d1802Of, r8d1802Line, r8d1802Level, isR8D1802, r8d1802Ids } from '../shared/social/npcR8d1802'

describe('NPC 睿智格', () => {
  it('每人都有睿智格记录', () => {
    for (const key of Object.keys(R8D1802)) {
      const v = r8d1802Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1802Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1802)[0]
    const v = r8d1802Of(key)!
    v.text = '污染'
    expect(r8d1802Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1802Of(bad)).toBeNull()
      expect(r8d1802Line(bad)).toBe('')
      expect(r8d1802Level(bad)).toBe(0)
      expect(isR8D1802(bad)).toBe(false)
    }
  })

  it('r8d1802Ids 与表键一致', () => {
    expect(r8d1802Ids()).toEqual(Object.keys(R8D1802))
  })

  it('r8d1802Level / isR8D1802 一致', () => {
    for (const key of Object.keys(R8D1802)) expect(r8d1802Level(key)).toBe(r8d1802Of(key)!.level)
    const hit = Object.keys(R8D1802).find((k) => r8d1802Level(k) >= 2)!
    expect(isR8D1802(hit)).toBe(true)
    expect(isR8D1802('nope')).toBe(false)
  })

  it('r8d1802Line 含文字', () => {
    const key = Object.keys(R8D1802)[0]
    expect(r8d1802Line(key)).toContain(r8d1802Of(key)!.text)
  })
})
