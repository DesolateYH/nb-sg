import { describe, it, expect } from 'vitest'
import { R8D2844, r8d2844Of, r8d2844Line, r8d2844Level, isR8D2844, r8d2844Ids } from '../shared/social/npcR8d2844'

describe('NPC 小心肃', () => {
  it('每人都有小心肃记录', () => {
    for (const key of Object.keys(R8D2844)) {
      const v = r8d2844Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2844Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2844)[0]
    const v = r8d2844Of(key)!
    v.text = '污染'
    expect(r8d2844Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2844Of(bad)).toBeNull()
      expect(r8d2844Line(bad)).toBe('')
      expect(r8d2844Level(bad)).toBe(0)
      expect(isR8D2844(bad)).toBe(false)
    }
  })

  it('r8d2844Ids 与表键一致', () => {
    expect(r8d2844Ids()).toEqual(Object.keys(R8D2844))
  })

  it('r8d2844Level / isR8D2844 一致', () => {
    for (const key of Object.keys(R8D2844)) expect(r8d2844Level(key)).toBe(r8d2844Of(key)!.level)
    const hit = Object.keys(R8D2844).find((k) => r8d2844Level(k) >= 4)!
    expect(isR8D2844(hit)).toBe(true)
    expect(isR8D2844('nope')).toBe(false)
  })

  it('r8d2844Line 含文字', () => {
    const key = Object.keys(R8D2844)[0]
    expect(r8d2844Line(key)).toContain(r8d2844Of(key)!.text)
  })
})
