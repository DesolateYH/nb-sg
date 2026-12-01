import { describe, it, expect } from 'vitest'
import { R8D2654, r8d2654Of, r8d2654Line, r8d2654Level, isR8D2654, r8d2654Ids } from '../shared/social/npcR8d2654'

describe('NPC 仗义韧', () => {
  it('每人都有仗义韧记录', () => {
    for (const key of Object.keys(R8D2654)) {
      const v = r8d2654Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2654Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2654)[0]
    const v = r8d2654Of(key)!
    v.text = '污染'
    expect(r8d2654Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2654Of(bad)).toBeNull()
      expect(r8d2654Line(bad)).toBe('')
      expect(r8d2654Level(bad)).toBe(0)
      expect(isR8D2654(bad)).toBe(false)
    }
  })

  it('r8d2654Ids 与表键一致', () => {
    expect(r8d2654Ids()).toEqual(Object.keys(R8D2654))
  })

  it('r8d2654Level / isR8D2654 一致', () => {
    for (const key of Object.keys(R8D2654)) expect(r8d2654Level(key)).toBe(r8d2654Of(key)!.level)
    const hit = Object.keys(R8D2654).find((k) => r8d2654Level(k) >= 4)!
    expect(isR8D2654(hit)).toBe(true)
    expect(isR8D2654('nope')).toBe(false)
  })

  it('r8d2654Line 含文字', () => {
    const key = Object.keys(R8D2654)[0]
    expect(r8d2654Line(key)).toContain(r8d2654Of(key)!.text)
  })
})
