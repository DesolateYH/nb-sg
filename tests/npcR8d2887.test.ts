import { describe, it, expect } from 'vitest'
import { R8D2887, r8d2887Of, r8d2887Line, r8d2887Level, isR8D2887, r8d2887Ids } from '../shared/social/npcR8d2887'

describe('NPC 廉洁肃', () => {
  it('每人都有廉洁肃记录', () => {
    for (const key of Object.keys(R8D2887)) {
      const v = r8d2887Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2887Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2887)[0]
    const v = r8d2887Of(key)!
    v.text = '污染'
    expect(r8d2887Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2887Of(bad)).toBeNull()
      expect(r8d2887Line(bad)).toBe('')
      expect(r8d2887Level(bad)).toBe(0)
      expect(isR8D2887(bad)).toBe(false)
    }
  })

  it('r8d2887Ids 与表键一致', () => {
    expect(r8d2887Ids()).toEqual(Object.keys(R8D2887))
  })

  it('r8d2887Level / isR8D2887 一致', () => {
    for (const key of Object.keys(R8D2887)) expect(r8d2887Level(key)).toBe(r8d2887Of(key)!.level)
    const hit = Object.keys(R8D2887).find((k) => r8d2887Level(k) >= 2)!
    expect(isR8D2887(hit)).toBe(true)
    expect(isR8D2887('nope')).toBe(false)
  })

  it('r8d2887Line 含文字', () => {
    const key = Object.keys(R8D2887)[0]
    expect(r8d2887Line(key)).toContain(r8d2887Of(key)!.text)
  })
})
