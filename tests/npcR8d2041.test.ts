import { describe, it, expect } from 'vitest'
import { R8D2041, r8d2041Of, r8d2041Line, r8d2041Level, isR8D2041, r8d2041Ids } from '../shared/social/npcR8d2041'

describe('NPC 谦逊风', () => {
  it('每人都有谦逊风记录', () => {
    for (const key of Object.keys(R8D2041)) {
      const v = r8d2041Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2041Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2041)[0]
    const v = r8d2041Of(key)!
    v.text = '污染'
    expect(r8d2041Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2041Of(bad)).toBeNull()
      expect(r8d2041Line(bad)).toBe('')
      expect(r8d2041Level(bad)).toBe(0)
      expect(isR8D2041(bad)).toBe(false)
    }
  })

  it('r8d2041Ids 与表键一致', () => {
    expect(r8d2041Ids()).toEqual(Object.keys(R8D2041))
  })

  it('r8d2041Level / isR8D2041 一致', () => {
    for (const key of Object.keys(R8D2041)) expect(r8d2041Level(key)).toBe(r8d2041Of(key)!.level)
    const hit = Object.keys(R8D2041).find((k) => r8d2041Level(k) >= 1)!
    expect(isR8D2041(hit)).toBe(true)
    expect(isR8D2041('nope')).toBe(false)
  })

  it('r8d2041Line 含文字', () => {
    const key = Object.keys(R8D2041)[0]
    expect(r8d2041Line(key)).toContain(r8d2041Of(key)!.text)
  })
})
