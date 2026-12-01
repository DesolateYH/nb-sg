import { describe, it, expect } from 'vitest'
import { R8D2227, r8d2227Of, r8d2227Line, r8d2227Level, isR8D2227, r8d2227Ids } from '../shared/social/npcR8d2227'

describe('NPC 稳重态', () => {
  it('每人都有稳重态记录', () => {
    for (const key of Object.keys(R8D2227)) {
      const v = r8d2227Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2227Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2227)[0]
    const v = r8d2227Of(key)!
    v.text = '污染'
    expect(r8d2227Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2227Of(bad)).toBeNull()
      expect(r8d2227Line(bad)).toBe('')
      expect(r8d2227Level(bad)).toBe(0)
      expect(isR8D2227(bad)).toBe(false)
    }
  })

  it('r8d2227Ids 与表键一致', () => {
    expect(r8d2227Ids()).toEqual(Object.keys(R8D2227))
  })

  it('r8d2227Level / isR8D2227 一致', () => {
    for (const key of Object.keys(R8D2227)) expect(r8d2227Level(key)).toBe(r8d2227Of(key)!.level)
    const hit = Object.keys(R8D2227).find((k) => r8d2227Level(k) >= 2)!
    expect(isR8D2227(hit)).toBe(true)
    expect(isR8D2227('nope')).toBe(false)
  })

  it('r8d2227Line 含文字', () => {
    const key = Object.keys(R8D2227)[0]
    expect(r8d2227Line(key)).toContain(r8d2227Of(key)!.text)
  })
})
