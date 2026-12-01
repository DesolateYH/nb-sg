import { describe, it, expect } from 'vitest'
import { R8D2849, r8d2849Of, r8d2849Line, r8d2849Level, isR8D2849, r8d2849Ids } from '../shared/social/npcR8d2849'

describe('NPC 圆滑肃', () => {
  it('每人都有圆滑肃记录', () => {
    for (const key of Object.keys(R8D2849)) {
      const v = r8d2849Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2849Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2849)[0]
    const v = r8d2849Of(key)!
    v.text = '污染'
    expect(r8d2849Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2849Of(bad)).toBeNull()
      expect(r8d2849Line(bad)).toBe('')
      expect(r8d2849Level(bad)).toBe(0)
      expect(isR8D2849(bad)).toBe(false)
    }
  })

  it('r8d2849Ids 与表键一致', () => {
    expect(r8d2849Ids()).toEqual(Object.keys(R8D2849))
  })

  it('r8d2849Level / isR8D2849 一致', () => {
    for (const key of Object.keys(R8D2849)) expect(r8d2849Level(key)).toBe(r8d2849Of(key)!.level)
    const hit = Object.keys(R8D2849).find((k) => r8d2849Level(k) >= 4)!
    expect(isR8D2849(hit)).toBe(true)
    expect(isR8D2849('nope')).toBe(false)
  })

  it('r8d2849Line 含文字', () => {
    const key = Object.keys(R8D2849)[0]
    expect(r8d2849Line(key)).toContain(r8d2849Of(key)!.text)
  })
})
