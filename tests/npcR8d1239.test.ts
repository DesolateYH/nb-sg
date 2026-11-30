import { describe, it, expect } from 'vitest'
import { R8D1239, r8d1239Of, r8d1239Line, r8d1239Level, isR8D1239, r8d1239Ids } from '../shared/social/npcR8d1239'

describe('NPC 温和意', () => {
  it('每人都有温和意记录', () => {
    for (const key of Object.keys(R8D1239)) {
      const v = r8d1239Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1239Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1239)[0]
    const v = r8d1239Of(key)!
    v.text = '污染'
    expect(r8d1239Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1239Of(bad)).toBeNull()
      expect(r8d1239Line(bad)).toBe('')
      expect(r8d1239Level(bad)).toBe(0)
      expect(isR8D1239(bad)).toBe(false)
    }
  })

  it('r8d1239Ids 与表键一致', () => {
    expect(r8d1239Ids()).toEqual(Object.keys(R8D1239))
  })

  it('r8d1239Level / isR8D1239 一致', () => {
    for (const key of Object.keys(R8D1239)) expect(r8d1239Level(key)).toBe(r8d1239Of(key)!.level)
    const hit = Object.keys(R8D1239).find((k) => r8d1239Level(k) >= 4)!
    expect(isR8D1239(hit)).toBe(true)
    expect(isR8D1239('nope')).toBe(false)
  })

  it('r8d1239Line 含文字', () => {
    const key = Object.keys(R8D1239)[0]
    expect(r8d1239Line(key)).toContain(r8d1239Of(key)!.text)
  })
})
