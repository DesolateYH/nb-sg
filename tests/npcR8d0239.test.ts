import { describe, it, expect } from 'vitest'
import { R8D0239, r8d0239Of, r8d0239Line, r8d0239Level, isR8D0239, r8d0239Ids } from '../shared/social/npcR8d0239'

describe('NPC 温和性', () => {
  it('每人都有温和性记录', () => {
    for (const key of Object.keys(R8D0239)) {
      const v = r8d0239Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0239Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0239)[0]
    const v = r8d0239Of(key)!
    v.text = '污染'
    expect(r8d0239Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0239Of(bad)).toBeNull()
      expect(r8d0239Line(bad)).toBe('')
      expect(r8d0239Level(bad)).toBe(0)
      expect(isR8D0239(bad)).toBe(false)
    }
  })

  it('r8d0239Ids 与表键一致', () => {
    expect(r8d0239Ids()).toEqual(Object.keys(R8D0239))
  })

  it('r8d0239Level / isR8D0239 一致', () => {
    for (const key of Object.keys(R8D0239)) expect(r8d0239Level(key)).toBe(r8d0239Of(key)!.level)
    const hit = Object.keys(R8D0239).find((k) => r8d0239Level(k) >= 4)!
    expect(isR8D0239(hit)).toBe(true)
    expect(isR8D0239('nope')).toBe(false)
  })

  it('r8d0239Line 含文字', () => {
    const key = Object.keys(R8D0239)[0]
    expect(r8d0239Line(key)).toContain(r8d0239Of(key)!.text)
  })
})
