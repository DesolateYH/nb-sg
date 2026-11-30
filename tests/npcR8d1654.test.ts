import { describe, it, expect } from 'vitest'
import { R8D1654, r8d1654Of, r8d1654Line, r8d1654Level, isR8D1654, r8d1654Ids } from '../shared/social/npcR8d1654'

describe('NPC 仗义识', () => {
  it('每人都有仗义识记录', () => {
    for (const key of Object.keys(R8D1654)) {
      const v = r8d1654Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1654Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1654)[0]
    const v = r8d1654Of(key)!
    v.text = '污染'
    expect(r8d1654Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1654Of(bad)).toBeNull()
      expect(r8d1654Line(bad)).toBe('')
      expect(r8d1654Level(bad)).toBe(0)
      expect(isR8D1654(bad)).toBe(false)
    }
  })

  it('r8d1654Ids 与表键一致', () => {
    expect(r8d1654Ids()).toEqual(Object.keys(R8D1654))
  })

  it('r8d1654Level / isR8D1654 一致', () => {
    for (const key of Object.keys(R8D1654)) expect(r8d1654Level(key)).toBe(r8d1654Of(key)!.level)
    const hit = Object.keys(R8D1654).find((k) => r8d1654Level(k) >= 4)!
    expect(isR8D1654(hit)).toBe(true)
    expect(isR8D1654('nope')).toBe(false)
  })

  it('r8d1654Line 含文字', () => {
    const key = Object.keys(R8D1654)[0]
    expect(r8d1654Line(key)).toContain(r8d1654Of(key)!.text)
  })
})
