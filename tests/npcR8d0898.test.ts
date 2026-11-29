import { describe, it, expect } from 'vitest'
import { R8D0898, r8d0898Of, r8d0898Line, r8d0898Level, isR8D0898, r8d0898Ids } from '../shared/social/npcR8d0898'

describe('NPC 毅力胆', () => {
  it('每人都有毅力胆记录', () => {
    for (const key of Object.keys(R8D0898)) {
      const v = r8d0898Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0898Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0898)[0]
    const v = r8d0898Of(key)!
    v.text = '污染'
    expect(r8d0898Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0898Of(bad)).toBeNull()
      expect(r8d0898Line(bad)).toBe('')
      expect(r8d0898Level(bad)).toBe(0)
      expect(isR8D0898(bad)).toBe(false)
    }
  })

  it('r8d0898Ids 与表键一致', () => {
    expect(r8d0898Ids()).toEqual(Object.keys(R8D0898))
  })

  it('r8d0898Level / isR8D0898 一致', () => {
    for (const key of Object.keys(R8D0898)) expect(r8d0898Level(key)).toBe(r8d0898Of(key)!.level)
    const hit = Object.keys(R8D0898).find((k) => r8d0898Level(k) >= 3)!
    expect(isR8D0898(hit)).toBe(true)
    expect(isR8D0898('nope')).toBe(false)
  })

  it('r8d0898Line 含文字', () => {
    const key = Object.keys(R8D0898)[0]
    expect(r8d0898Line(key)).toContain(r8d0898Of(key)!.text)
  })
})
