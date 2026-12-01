import { describe, it, expect } from 'vitest'
import { R8D2776, r8d2776Of, r8d2776Line, r8d2776Level, isR8D2776, r8d2776Ids } from '../shared/social/npcR8d2776'

describe('NPC 直率朗', () => {
  it('每人都有直率朗记录', () => {
    for (const key of Object.keys(R8D2776)) {
      const v = r8d2776Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2776Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2776)[0]
    const v = r8d2776Of(key)!
    v.text = '污染'
    expect(r8d2776Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2776Of(bad)).toBeNull()
      expect(r8d2776Line(bad)).toBe('')
      expect(r8d2776Level(bad)).toBe(0)
      expect(isR8D2776(bad)).toBe(false)
    }
  })

  it('r8d2776Ids 与表键一致', () => {
    expect(r8d2776Ids()).toEqual(Object.keys(R8D2776))
  })

  it('r8d2776Level / isR8D2776 一致', () => {
    for (const key of Object.keys(R8D2776)) expect(r8d2776Level(key)).toBe(r8d2776Of(key)!.level)
    const hit = Object.keys(R8D2776).find((k) => r8d2776Level(k) >= 1)!
    expect(isR8D2776(hit)).toBe(true)
    expect(isR8D2776('nope')).toBe(false)
  })

  it('r8d2776Line 含文字', () => {
    const key = Object.keys(R8D2776)[0]
    expect(r8d2776Line(key)).toContain(r8d2776Of(key)!.text)
  })
})
