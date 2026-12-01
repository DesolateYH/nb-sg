import { describe, it, expect } from 'vitest'
import { R8D2963, r8d2963Of, r8d2963Line, r8d2963Level, isR8D2963, r8d2963Ids } from '../shared/social/npcR8d2963'

describe('NPC 风趣穆', () => {
  it('每人都有风趣穆记录', () => {
    for (const key of Object.keys(R8D2963)) {
      const v = r8d2963Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2963Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2963)[0]
    const v = r8d2963Of(key)!
    v.text = '污染'
    expect(r8d2963Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2963Of(bad)).toBeNull()
      expect(r8d2963Line(bad)).toBe('')
      expect(r8d2963Level(bad)).toBe(0)
      expect(isR8D2963(bad)).toBe(false)
    }
  })

  it('r8d2963Ids 与表键一致', () => {
    expect(r8d2963Ids()).toEqual(Object.keys(R8D2963))
  })

  it('r8d2963Level / isR8D2963 一致', () => {
    for (const key of Object.keys(R8D2963)) expect(r8d2963Level(key)).toBe(r8d2963Of(key)!.level)
    const hit = Object.keys(R8D2963).find((k) => r8d2963Level(k) >= 3)!
    expect(isR8D2963(hit)).toBe(true)
    expect(isR8D2963('nope')).toBe(false)
  })

  it('r8d2963Line 含文字', () => {
    const key = Object.keys(R8D2963)[0]
    expect(r8d2963Line(key)).toContain(r8d2963Of(key)!.text)
  })
})
