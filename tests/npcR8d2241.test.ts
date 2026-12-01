import { describe, it, expect } from 'vitest'
import { R8D2241, r8d2241Of, r8d2241Line, r8d2241Level, isR8D2241, r8d2241Ids } from '../shared/social/npcR8d2241'

describe('NPC 谦逊态', () => {
  it('每人都有谦逊态记录', () => {
    for (const key of Object.keys(R8D2241)) {
      const v = r8d2241Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2241Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2241)[0]
    const v = r8d2241Of(key)!
    v.text = '污染'
    expect(r8d2241Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2241Of(bad)).toBeNull()
      expect(r8d2241Line(bad)).toBe('')
      expect(r8d2241Level(bad)).toBe(0)
      expect(isR8D2241(bad)).toBe(false)
    }
  })

  it('r8d2241Ids 与表键一致', () => {
    expect(r8d2241Ids()).toEqual(Object.keys(R8D2241))
  })

  it('r8d2241Level / isR8D2241 一致', () => {
    for (const key of Object.keys(R8D2241)) expect(r8d2241Level(key)).toBe(r8d2241Of(key)!.level)
    const hit = Object.keys(R8D2241).find((k) => r8d2241Level(k) >= 1)!
    expect(isR8D2241(hit)).toBe(true)
    expect(isR8D2241('nope')).toBe(false)
  })

  it('r8d2241Line 含文字', () => {
    const key = Object.keys(R8D2241)[0]
    expect(r8d2241Line(key)).toContain(r8d2241Of(key)!.text)
  })
})
