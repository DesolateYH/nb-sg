import { describe, it, expect } from 'vitest'
import { R8D2278, r8d2278Of, r8d2278Line, r8d2278Level, isR8D2278, r8d2278Ids } from '../shared/social/npcR8d2278'

describe('NPC 真诚态', () => {
  it('每人都有真诚态记录', () => {
    for (const key of Object.keys(R8D2278)) {
      const v = r8d2278Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2278Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2278)[0]
    const v = r8d2278Of(key)!
    v.text = '污染'
    expect(r8d2278Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2278Of(bad)).toBeNull()
      expect(r8d2278Line(bad)).toBe('')
      expect(r8d2278Level(bad)).toBe(0)
      expect(isR8D2278(bad)).toBe(false)
    }
  })

  it('r8d2278Ids 与表键一致', () => {
    expect(r8d2278Ids()).toEqual(Object.keys(R8D2278))
  })

  it('r8d2278Level / isR8D2278 一致', () => {
    for (const key of Object.keys(R8D2278)) expect(r8d2278Level(key)).toBe(r8d2278Of(key)!.level)
    const hit = Object.keys(R8D2278).find((k) => r8d2278Level(k) >= 3)!
    expect(isR8D2278(hit)).toBe(true)
    expect(isR8D2278('nope')).toBe(false)
  })

  it('r8d2278Line 含文字', () => {
    const key = Object.keys(R8D2278)[0]
    expect(r8d2278Line(key)).toContain(r8d2278Of(key)!.text)
  })
})
