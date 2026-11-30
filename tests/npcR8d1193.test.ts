import { describe, it, expect } from 'vitest'
import { R8D1193, r8d1193Of, r8d1193Line, r8d1193Level, isR8D1193, r8d1193Ids } from '../shared/social/npcR8d1193'

describe('NPC 无私情', () => {
  it('每人都有无私情记录', () => {
    for (const key of Object.keys(R8D1193)) {
      const v = r8d1193Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1193Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1193)[0]
    const v = r8d1193Of(key)!
    v.text = '污染'
    expect(r8d1193Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1193Of(bad)).toBeNull()
      expect(r8d1193Line(bad)).toBe('')
      expect(r8d1193Level(bad)).toBe(0)
      expect(isR8D1193(bad)).toBe(false)
    }
  })

  it('r8d1193Ids 与表键一致', () => {
    expect(r8d1193Ids()).toEqual(Object.keys(R8D1193))
  })

  it('r8d1193Level / isR8D1193 一致', () => {
    for (const key of Object.keys(R8D1193)) expect(r8d1193Level(key)).toBe(r8d1193Of(key)!.level)
    const hit = Object.keys(R8D1193).find((k) => r8d1193Level(k) >= 3)!
    expect(isR8D1193(hit)).toBe(true)
    expect(isR8D1193('nope')).toBe(false)
  })

  it('r8d1193Line 含文字', () => {
    const key = Object.keys(R8D1193)[0]
    expect(r8d1193Line(key)).toContain(r8d1193Of(key)!.text)
  })
})
