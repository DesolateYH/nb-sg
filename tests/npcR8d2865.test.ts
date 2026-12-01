import { describe, it, expect } from 'vitest'
import { R8D2865, r8d2865Of, r8d2865Line, r8d2865Level, isR8D2865, r8d2865Ids } from '../shared/social/npcR8d2865'

describe('NPC 自信肃', () => {
  it('每人都有自信肃记录', () => {
    for (const key of Object.keys(R8D2865)) {
      const v = r8d2865Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2865Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2865)[0]
    const v = r8d2865Of(key)!
    v.text = '污染'
    expect(r8d2865Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2865Of(bad)).toBeNull()
      expect(r8d2865Line(bad)).toBe('')
      expect(r8d2865Level(bad)).toBe(0)
      expect(isR8D2865(bad)).toBe(false)
    }
  })

  it('r8d2865Ids 与表键一致', () => {
    expect(r8d2865Ids()).toEqual(Object.keys(R8D2865))
  })

  it('r8d2865Level / isR8D2865 一致', () => {
    for (const key of Object.keys(R8D2865)) expect(r8d2865Level(key)).toBe(r8d2865Of(key)!.level)
    const hit = Object.keys(R8D2865).find((k) => r8d2865Level(k) >= 5)!
    expect(isR8D2865(hit)).toBe(true)
    expect(isR8D2865('nope')).toBe(false)
  })

  it('r8d2865Line 含文字', () => {
    const key = Object.keys(R8D2865)[0]
    expect(r8d2865Line(key)).toContain(r8d2865Of(key)!.text)
  })
})
