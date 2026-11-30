import { describe, it, expect } from 'vitest'
import { R8D1844, r8d1844Of, r8d1844Line, r8d1844Level, isR8D1844, r8d1844Ids } from '../shared/social/npcR8d1844'

describe('NPC 小心格', () => {
  it('每人都有小心格记录', () => {
    for (const key of Object.keys(R8D1844)) {
      const v = r8d1844Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1844Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1844)[0]
    const v = r8d1844Of(key)!
    v.text = '污染'
    expect(r8d1844Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1844Of(bad)).toBeNull()
      expect(r8d1844Line(bad)).toBe('')
      expect(r8d1844Level(bad)).toBe(0)
      expect(isR8D1844(bad)).toBe(false)
    }
  })

  it('r8d1844Ids 与表键一致', () => {
    expect(r8d1844Ids()).toEqual(Object.keys(R8D1844))
  })

  it('r8d1844Level / isR8D1844 一致', () => {
    for (const key of Object.keys(R8D1844)) expect(r8d1844Level(key)).toBe(r8d1844Of(key)!.level)
    const hit = Object.keys(R8D1844).find((k) => r8d1844Level(k) >= 4)!
    expect(isR8D1844(hit)).toBe(true)
    expect(isR8D1844('nope')).toBe(false)
  })

  it('r8d1844Line 含文字', () => {
    const key = Object.keys(R8D1844)[0]
    expect(r8d1844Line(key)).toContain(r8d1844Of(key)!.text)
  })
})
