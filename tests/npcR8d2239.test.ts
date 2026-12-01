import { describe, it, expect } from 'vitest'
import { R8D2239, r8d2239Of, r8d2239Line, r8d2239Level, isR8D2239, r8d2239Ids } from '../shared/social/npcR8d2239'

describe('NPC 温和态', () => {
  it('每人都有温和态记录', () => {
    for (const key of Object.keys(R8D2239)) {
      const v = r8d2239Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2239Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2239)[0]
    const v = r8d2239Of(key)!
    v.text = '污染'
    expect(r8d2239Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2239Of(bad)).toBeNull()
      expect(r8d2239Line(bad)).toBe('')
      expect(r8d2239Level(bad)).toBe(0)
      expect(isR8D2239(bad)).toBe(false)
    }
  })

  it('r8d2239Ids 与表键一致', () => {
    expect(r8d2239Ids()).toEqual(Object.keys(R8D2239))
  })

  it('r8d2239Level / isR8D2239 一致', () => {
    for (const key of Object.keys(R8D2239)) expect(r8d2239Level(key)).toBe(r8d2239Of(key)!.level)
    const hit = Object.keys(R8D2239).find((k) => r8d2239Level(k) >= 4)!
    expect(isR8D2239(hit)).toBe(true)
    expect(isR8D2239('nope')).toBe(false)
  })

  it('r8d2239Line 含文字', () => {
    const key = Object.keys(R8D2239)[0]
    expect(r8d2239Line(key)).toContain(r8d2239Of(key)!.text)
  })
})
