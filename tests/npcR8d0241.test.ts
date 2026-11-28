import { describe, it, expect } from 'vitest'
import { R8D0241, r8d0241Of, r8d0241Line, r8d0241Level, isR8D0241, r8d0241Ids } from '../shared/social/npcR8d0241'

describe('NPC 谦逊性', () => {
  it('每人都有谦逊性记录', () => {
    for (const key of Object.keys(R8D0241)) {
      const v = r8d0241Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0241Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0241)[0]
    const v = r8d0241Of(key)!
    v.text = '污染'
    expect(r8d0241Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0241Of(bad)).toBeNull()
      expect(r8d0241Line(bad)).toBe('')
      expect(r8d0241Level(bad)).toBe(0)
      expect(isR8D0241(bad)).toBe(false)
    }
  })

  it('r8d0241Ids 与表键一致', () => {
    expect(r8d0241Ids()).toEqual(Object.keys(R8D0241))
  })

  it('r8d0241Level / isR8D0241 一致', () => {
    for (const key of Object.keys(R8D0241)) expect(r8d0241Level(key)).toBe(r8d0241Of(key)!.level)
    const hit = Object.keys(R8D0241).find((k) => r8d0241Level(k) >= 1)!
    expect(isR8D0241(hit)).toBe(true)
    expect(isR8D0241('nope')).toBe(false)
  })

  it('r8d0241Line 含文字', () => {
    const key = Object.keys(R8D0241)[0]
    expect(r8d0241Line(key)).toContain(r8d0241Of(key)!.text)
  })
})
