import { describe, it, expect } from 'vitest'
import { R8D0842, r8d0842Of, r8d0842Line, r8d0842Level, isR8D0842, r8d0842Ids } from '../shared/social/npcR8d0842'

describe('NPC 虚心胆', () => {
  it('每人都有虚心胆记录', () => {
    for (const key of Object.keys(R8D0842)) {
      const v = r8d0842Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0842Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0842)[0]
    const v = r8d0842Of(key)!
    v.text = '污染'
    expect(r8d0842Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0842Of(bad)).toBeNull()
      expect(r8d0842Line(bad)).toBe('')
      expect(r8d0842Level(bad)).toBe(0)
      expect(isR8D0842(bad)).toBe(false)
    }
  })

  it('r8d0842Ids 与表键一致', () => {
    expect(r8d0842Ids()).toEqual(Object.keys(R8D0842))
  })

  it('r8d0842Level / isR8D0842 一致', () => {
    for (const key of Object.keys(R8D0842)) expect(r8d0842Level(key)).toBe(r8d0842Of(key)!.level)
    const hit = Object.keys(R8D0842).find((k) => r8d0842Level(k) >= 2)!
    expect(isR8D0842(hit)).toBe(true)
    expect(isR8D0842('nope')).toBe(false)
  })

  it('r8d0842Line 含文字', () => {
    const key = Object.keys(R8D0842)[0]
    expect(r8d0842Line(key)).toContain(r8d0842Of(key)!.text)
  })
})
