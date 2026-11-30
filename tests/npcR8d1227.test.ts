import { describe, it, expect } from 'vitest'
import { R8D1227, r8d1227Of, r8d1227Line, r8d1227Level, isR8D1227, r8d1227Ids } from '../shared/social/npcR8d1227'

describe('NPC 稳重意', () => {
  it('每人都有稳重意记录', () => {
    for (const key of Object.keys(R8D1227)) {
      const v = r8d1227Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1227Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1227)[0]
    const v = r8d1227Of(key)!
    v.text = '污染'
    expect(r8d1227Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1227Of(bad)).toBeNull()
      expect(r8d1227Line(bad)).toBe('')
      expect(r8d1227Level(bad)).toBe(0)
      expect(isR8D1227(bad)).toBe(false)
    }
  })

  it('r8d1227Ids 与表键一致', () => {
    expect(r8d1227Ids()).toEqual(Object.keys(R8D1227))
  })

  it('r8d1227Level / isR8D1227 一致', () => {
    for (const key of Object.keys(R8D1227)) expect(r8d1227Level(key)).toBe(r8d1227Of(key)!.level)
    const hit = Object.keys(R8D1227).find((k) => r8d1227Level(k) >= 2)!
    expect(isR8D1227(hit)).toBe(true)
    expect(isR8D1227('nope')).toBe(false)
  })

  it('r8d1227Line 含文字', () => {
    const key = Object.keys(R8D1227)[0]
    expect(r8d1227Line(key)).toContain(r8d1227Of(key)!.text)
  })
})
