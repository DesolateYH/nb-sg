import { describe, it, expect } from 'vitest'
import { R8D1124, r8d1124Of, r8d1124Line, r8d1124Level, isR8D1124, r8d1124Ids } from '../shared/social/npcR8d1124'

describe('NPC 细心情', () => {
  it('每人都有细心情记录', () => {
    for (const key of Object.keys(R8D1124)) {
      const v = r8d1124Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1124Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1124)[0]
    const v = r8d1124Of(key)!
    v.text = '污染'
    expect(r8d1124Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1124Of(bad)).toBeNull()
      expect(r8d1124Line(bad)).toBe('')
      expect(r8d1124Level(bad)).toBe(0)
      expect(isR8D1124(bad)).toBe(false)
    }
  })

  it('r8d1124Ids 与表键一致', () => {
    expect(r8d1124Ids()).toEqual(Object.keys(R8D1124))
  })

  it('r8d1124Level / isR8D1124 一致', () => {
    for (const key of Object.keys(R8D1124)) expect(r8d1124Level(key)).toBe(r8d1124Of(key)!.level)
    const hit = Object.keys(R8D1124).find((k) => r8d1124Level(k) >= 4)!
    expect(isR8D1124(hit)).toBe(true)
    expect(isR8D1124('nope')).toBe(false)
  })

  it('r8d1124Line 含文字', () => {
    const key = Object.keys(R8D1124)[0]
    expect(r8d1124Line(key)).toContain(r8d1124Of(key)!.text)
  })
})
