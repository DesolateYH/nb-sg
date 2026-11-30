import { describe, it, expect } from 'vitest'
import { R8D1241, r8d1241Of, r8d1241Line, r8d1241Level, isR8D1241, r8d1241Ids } from '../shared/social/npcR8d1241'

describe('NPC 谦逊意', () => {
  it('每人都有谦逊意记录', () => {
    for (const key of Object.keys(R8D1241)) {
      const v = r8d1241Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1241Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1241)[0]
    const v = r8d1241Of(key)!
    v.text = '污染'
    expect(r8d1241Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1241Of(bad)).toBeNull()
      expect(r8d1241Line(bad)).toBe('')
      expect(r8d1241Level(bad)).toBe(0)
      expect(isR8D1241(bad)).toBe(false)
    }
  })

  it('r8d1241Ids 与表键一致', () => {
    expect(r8d1241Ids()).toEqual(Object.keys(R8D1241))
  })

  it('r8d1241Level / isR8D1241 一致', () => {
    for (const key of Object.keys(R8D1241)) expect(r8d1241Level(key)).toBe(r8d1241Of(key)!.level)
    const hit = Object.keys(R8D1241).find((k) => r8d1241Level(k) >= 1)!
    expect(isR8D1241(hit)).toBe(true)
    expect(isR8D1241('nope')).toBe(false)
  })

  it('r8d1241Line 含文字', () => {
    const key = Object.keys(R8D1241)[0]
    expect(r8d1241Line(key)).toContain(r8d1241Of(key)!.text)
  })
})
