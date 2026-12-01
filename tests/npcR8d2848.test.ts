import { describe, it, expect } from 'vitest'
import { R8D2848, r8d2848Of, r8d2848Line, r8d2848Level, isR8D2848, r8d2848Ids } from '../shared/social/npcR8d2848'

describe('NPC 老练肃', () => {
  it('每人都有老练肃记录', () => {
    for (const key of Object.keys(R8D2848)) {
      const v = r8d2848Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2848Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2848)[0]
    const v = r8d2848Of(key)!
    v.text = '污染'
    expect(r8d2848Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2848Of(bad)).toBeNull()
      expect(r8d2848Line(bad)).toBe('')
      expect(r8d2848Level(bad)).toBe(0)
      expect(isR8D2848(bad)).toBe(false)
    }
  })

  it('r8d2848Ids 与表键一致', () => {
    expect(r8d2848Ids()).toEqual(Object.keys(R8D2848))
  })

  it('r8d2848Level / isR8D2848 一致', () => {
    for (const key of Object.keys(R8D2848)) expect(r8d2848Level(key)).toBe(r8d2848Of(key)!.level)
    const hit = Object.keys(R8D2848).find((k) => r8d2848Level(k) >= 3)!
    expect(isR8D2848(hit)).toBe(true)
    expect(isR8D2848('nope')).toBe(false)
  })

  it('r8d2848Line 含文字', () => {
    const key = Object.keys(R8D2848)[0]
    expect(r8d2848Line(key)).toContain(r8d2848Of(key)!.text)
  })
})
