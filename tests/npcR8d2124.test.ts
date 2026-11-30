import { describe, it, expect } from 'vitest'
import { R8D2124, r8d2124Of, r8d2124Line, r8d2124Level, isR8D2124, r8d2124Ids } from '../shared/social/npcR8d2124'

describe('NPC 细心姿', () => {
  it('每人都有细心姿记录', () => {
    for (const key of Object.keys(R8D2124)) {
      const v = r8d2124Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2124Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2124)[0]
    const v = r8d2124Of(key)!
    v.text = '污染'
    expect(r8d2124Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2124Of(bad)).toBeNull()
      expect(r8d2124Line(bad)).toBe('')
      expect(r8d2124Level(bad)).toBe(0)
      expect(isR8D2124(bad)).toBe(false)
    }
  })

  it('r8d2124Ids 与表键一致', () => {
    expect(r8d2124Ids()).toEqual(Object.keys(R8D2124))
  })

  it('r8d2124Level / isR8D2124 一致', () => {
    for (const key of Object.keys(R8D2124)) expect(r8d2124Level(key)).toBe(r8d2124Of(key)!.level)
    const hit = Object.keys(R8D2124).find((k) => r8d2124Level(k) >= 4)!
    expect(isR8D2124(hit)).toBe(true)
    expect(isR8D2124('nope')).toBe(false)
  })

  it('r8d2124Line 含文字', () => {
    const key = Object.keys(R8D2124)[0]
    expect(r8d2124Line(key)).toContain(r8d2124Of(key)!.text)
  })
})
