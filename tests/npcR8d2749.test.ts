import { describe, it, expect } from 'vitest'
import { R8D2749, r8d2749Of, r8d2749Line, r8d2749Level, isR8D2749, r8d2749Ids } from '../shared/social/npcR8d2749'

describe('NPC 圆滑朗', () => {
  it('每人都有圆滑朗记录', () => {
    for (const key of Object.keys(R8D2749)) {
      const v = r8d2749Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2749Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2749)[0]
    const v = r8d2749Of(key)!
    v.text = '污染'
    expect(r8d2749Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2749Of(bad)).toBeNull()
      expect(r8d2749Line(bad)).toBe('')
      expect(r8d2749Level(bad)).toBe(0)
      expect(isR8D2749(bad)).toBe(false)
    }
  })

  it('r8d2749Ids 与表键一致', () => {
    expect(r8d2749Ids()).toEqual(Object.keys(R8D2749))
  })

  it('r8d2749Level / isR8D2749 一致', () => {
    for (const key of Object.keys(R8D2749)) expect(r8d2749Level(key)).toBe(r8d2749Of(key)!.level)
    const hit = Object.keys(R8D2749).find((k) => r8d2749Level(k) >= 4)!
    expect(isR8D2749(hit)).toBe(true)
    expect(isR8D2749('nope')).toBe(false)
  })

  it('r8d2749Line 含文字', () => {
    const key = Object.keys(R8D2749)[0]
    expect(r8d2749Line(key)).toContain(r8d2749Of(key)!.text)
  })
})
