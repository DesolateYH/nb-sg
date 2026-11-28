import { describe, it, expect } from 'vitest'
import { R8D0041, r8d0041Of, r8d0041Line, r8d0041Level, isR8D0041, r8d0041Ids } from '../shared/social/npcR8d0041'

describe('NPC 谦逊度', () => {
  it('每人都有谦逊度记录', () => {
    for (const key of Object.keys(R8D0041)) {
      const v = r8d0041Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0041Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0041)[0]
    const v = r8d0041Of(key)!
    v.text = '污染'
    expect(r8d0041Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0041Of(bad)).toBeNull()
      expect(r8d0041Line(bad)).toBe('')
      expect(r8d0041Level(bad)).toBe(0)
      expect(isR8D0041(bad)).toBe(false)
    }
  })

  it('r8d0041Ids 与表键一致', () => {
    expect(r8d0041Ids()).toEqual(Object.keys(R8D0041))
  })

  it('r8d0041Level / isR8D0041 一致', () => {
    for (const key of Object.keys(R8D0041)) expect(r8d0041Level(key)).toBe(r8d0041Of(key)!.level)
    const hit = Object.keys(R8D0041).find((k) => r8d0041Level(k) >= 1)!
    expect(isR8D0041(hit)).toBe(true)
    expect(isR8D0041('nope')).toBe(false)
  })

  it('r8d0041Line 含文字', () => {
    const key = Object.keys(R8D0041)[0]
    expect(r8d0041Line(key)).toContain(r8d0041Of(key)!.text)
  })
})
