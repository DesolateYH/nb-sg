import { describe, it, expect } from 'vitest'
import { R8D2193, r8d2193Of, r8d2193Line, r8d2193Level, isR8D2193, r8d2193Ids } from '../shared/social/npcR8d2193'

describe('NPC 无私姿', () => {
  it('每人都有无私姿记录', () => {
    for (const key of Object.keys(R8D2193)) {
      const v = r8d2193Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2193Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2193)[0]
    const v = r8d2193Of(key)!
    v.text = '污染'
    expect(r8d2193Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2193Of(bad)).toBeNull()
      expect(r8d2193Line(bad)).toBe('')
      expect(r8d2193Level(bad)).toBe(0)
      expect(isR8D2193(bad)).toBe(false)
    }
  })

  it('r8d2193Ids 与表键一致', () => {
    expect(r8d2193Ids()).toEqual(Object.keys(R8D2193))
  })

  it('r8d2193Level / isR8D2193 一致', () => {
    for (const key of Object.keys(R8D2193)) expect(r8d2193Level(key)).toBe(r8d2193Of(key)!.level)
    const hit = Object.keys(R8D2193).find((k) => r8d2193Level(k) >= 3)!
    expect(isR8D2193(hit)).toBe(true)
    expect(isR8D2193('nope')).toBe(false)
  })

  it('r8d2193Line 含文字', () => {
    const key = Object.keys(R8D2193)[0]
    expect(r8d2193Line(key)).toContain(r8d2193Of(key)!.text)
  })
})
