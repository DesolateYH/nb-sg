import { describe, it, expect } from 'vitest'
import { R8D1041, r8d1041Of, r8d1041Line, r8d1041Level, isR8D1041, r8d1041Ids } from '../shared/social/npcR8d1041'

describe('NPC 谦逊志', () => {
  it('每人都有谦逊志记录', () => {
    for (const key of Object.keys(R8D1041)) {
      const v = r8d1041Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1041Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1041)[0]
    const v = r8d1041Of(key)!
    v.text = '污染'
    expect(r8d1041Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1041Of(bad)).toBeNull()
      expect(r8d1041Line(bad)).toBe('')
      expect(r8d1041Level(bad)).toBe(0)
      expect(isR8D1041(bad)).toBe(false)
    }
  })

  it('r8d1041Ids 与表键一致', () => {
    expect(r8d1041Ids()).toEqual(Object.keys(R8D1041))
  })

  it('r8d1041Level / isR8D1041 一致', () => {
    for (const key of Object.keys(R8D1041)) expect(r8d1041Level(key)).toBe(r8d1041Of(key)!.level)
    const hit = Object.keys(R8D1041).find((k) => r8d1041Level(k) >= 1)!
    expect(isR8D1041(hit)).toBe(true)
    expect(isR8D1041('nope')).toBe(false)
  })

  it('r8d1041Line 含文字', () => {
    const key = Object.keys(R8D1041)[0]
    expect(r8d1041Line(key)).toContain(r8d1041Of(key)!.text)
  })
})
