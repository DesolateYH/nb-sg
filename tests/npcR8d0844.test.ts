import { describe, it, expect } from 'vitest'
import { R8D0844, r8d0844Of, r8d0844Line, r8d0844Level, isR8D0844, r8d0844Ids } from '../shared/social/npcR8d0844'

describe('NPC 小心胆', () => {
  it('每人都有小心胆记录', () => {
    for (const key of Object.keys(R8D0844)) {
      const v = r8d0844Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0844Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0844)[0]
    const v = r8d0844Of(key)!
    v.text = '污染'
    expect(r8d0844Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0844Of(bad)).toBeNull()
      expect(r8d0844Line(bad)).toBe('')
      expect(r8d0844Level(bad)).toBe(0)
      expect(isR8D0844(bad)).toBe(false)
    }
  })

  it('r8d0844Ids 与表键一致', () => {
    expect(r8d0844Ids()).toEqual(Object.keys(R8D0844))
  })

  it('r8d0844Level / isR8D0844 一致', () => {
    for (const key of Object.keys(R8D0844)) expect(r8d0844Level(key)).toBe(r8d0844Of(key)!.level)
    const hit = Object.keys(R8D0844).find((k) => r8d0844Level(k) >= 4)!
    expect(isR8D0844(hit)).toBe(true)
    expect(isR8D0844('nope')).toBe(false)
  })

  it('r8d0844Line 含文字', () => {
    const key = Object.keys(R8D0844)[0]
    expect(r8d0844Line(key)).toContain(r8d0844Of(key)!.text)
  })
})
