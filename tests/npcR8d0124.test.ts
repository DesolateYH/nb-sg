import { describe, it, expect } from 'vitest'
import { R8D0124, r8d0124Of, r8d0124Line, r8d0124Level, isR8D0124, r8d0124Ids } from '../shared/social/npcR8d0124'

describe('NPC 细心感', () => {
  it('每人都有细心感记录', () => {
    for (const key of Object.keys(R8D0124)) {
      const v = r8d0124Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0124Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0124)[0]
    const v = r8d0124Of(key)!
    v.text = '污染'
    expect(r8d0124Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0124Of(bad)).toBeNull()
      expect(r8d0124Line(bad)).toBe('')
      expect(r8d0124Level(bad)).toBe(0)
      expect(isR8D0124(bad)).toBe(false)
    }
  })

  it('r8d0124Ids 与表键一致', () => {
    expect(r8d0124Ids()).toEqual(Object.keys(R8D0124))
  })

  it('r8d0124Level / isR8D0124 一致', () => {
    for (const key of Object.keys(R8D0124)) expect(r8d0124Level(key)).toBe(r8d0124Of(key)!.level)
    const hit = Object.keys(R8D0124).find((k) => r8d0124Level(k) >= 4)!
    expect(isR8D0124(hit)).toBe(true)
    expect(isR8D0124('nope')).toBe(false)
  })

  it('r8d0124Line 含文字', () => {
    const key = Object.keys(R8D0124)[0]
    expect(r8d0124Line(key)).toContain(r8d0124Of(key)!.text)
  })
})
