import { describe, it, expect } from 'vitest'
import { R8D0987, r8d0987Of, r8d0987Line, r8d0987Level, isR8D0987, r8d0987Ids } from '../shared/social/npcR8d0987'

describe('NPC 廉洁锋', () => {
  it('每人都有廉洁锋记录', () => {
    for (const key of Object.keys(R8D0987)) {
      const v = r8d0987Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0987Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0987)[0]
    const v = r8d0987Of(key)!
    v.text = '污染'
    expect(r8d0987Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0987Of(bad)).toBeNull()
      expect(r8d0987Line(bad)).toBe('')
      expect(r8d0987Level(bad)).toBe(0)
      expect(isR8D0987(bad)).toBe(false)
    }
  })

  it('r8d0987Ids 与表键一致', () => {
    expect(r8d0987Ids()).toEqual(Object.keys(R8D0987))
  })

  it('r8d0987Level / isR8D0987 一致', () => {
    for (const key of Object.keys(R8D0987)) expect(r8d0987Level(key)).toBe(r8d0987Of(key)!.level)
    const hit = Object.keys(R8D0987).find((k) => r8d0987Level(k) >= 2)!
    expect(isR8D0987(hit)).toBe(true)
    expect(isR8D0987('nope')).toBe(false)
  })

  it('r8d0987Line 含文字', () => {
    const key = Object.keys(R8D0987)[0]
    expect(r8d0987Line(key)).toContain(r8d0987Of(key)!.text)
  })
})
