import { describe, it, expect } from 'vitest'
import { R8D1776, r8d1776Of, r8d1776Line, r8d1776Level, isR8D1776, r8d1776Ids } from '../shared/social/npcR8d1776'

describe('NPC 直率品', () => {
  it('每人都有直率品记录', () => {
    for (const key of Object.keys(R8D1776)) {
      const v = r8d1776Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1776Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1776)[0]
    const v = r8d1776Of(key)!
    v.text = '污染'
    expect(r8d1776Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1776Of(bad)).toBeNull()
      expect(r8d1776Line(bad)).toBe('')
      expect(r8d1776Level(bad)).toBe(0)
      expect(isR8D1776(bad)).toBe(false)
    }
  })

  it('r8d1776Ids 与表键一致', () => {
    expect(r8d1776Ids()).toEqual(Object.keys(R8D1776))
  })

  it('r8d1776Level / isR8D1776 一致', () => {
    for (const key of Object.keys(R8D1776)) expect(r8d1776Level(key)).toBe(r8d1776Of(key)!.level)
    const hit = Object.keys(R8D1776).find((k) => r8d1776Level(k) >= 1)!
    expect(isR8D1776(hit)).toBe(true)
    expect(isR8D1776('nope')).toBe(false)
  })

  it('r8d1776Line 含文字', () => {
    const key = Object.keys(R8D1776)[0]
    expect(r8d1776Line(key)).toContain(r8d1776Of(key)!.text)
  })
})
