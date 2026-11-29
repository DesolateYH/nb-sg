import { describe, it, expect } from 'vitest'
import { R8D0654, r8d0654Of, r8d0654Line, r8d0654Level, isR8D0654, r8d0654Ids } from '../shared/social/npcR8d0654'

describe('NPC 仗义韵', () => {
  it('每人都有仗义韵记录', () => {
    for (const key of Object.keys(R8D0654)) {
      const v = r8d0654Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0654Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0654)[0]
    const v = r8d0654Of(key)!
    v.text = '污染'
    expect(r8d0654Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0654Of(bad)).toBeNull()
      expect(r8d0654Line(bad)).toBe('')
      expect(r8d0654Level(bad)).toBe(0)
      expect(isR8D0654(bad)).toBe(false)
    }
  })

  it('r8d0654Ids 与表键一致', () => {
    expect(r8d0654Ids()).toEqual(Object.keys(R8D0654))
  })

  it('r8d0654Level / isR8D0654 一致', () => {
    for (const key of Object.keys(R8D0654)) expect(r8d0654Level(key)).toBe(r8d0654Of(key)!.level)
    const hit = Object.keys(R8D0654).find((k) => r8d0654Level(k) >= 4)!
    expect(isR8D0654(hit)).toBe(true)
    expect(isR8D0654('nope')).toBe(false)
  })

  it('r8d0654Line 含文字', () => {
    const key = Object.keys(R8D0654)[0]
    expect(r8d0654Line(key)).toContain(r8d0654Of(key)!.text)
  })
})
