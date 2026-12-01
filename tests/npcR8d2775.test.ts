import { describe, it, expect } from 'vitest'
import { R8D2775, r8d2775Of, r8d2775Line, r8d2775Level, isR8D2775, r8d2775Ids } from '../shared/social/npcR8d2775'

describe('NPC 豪放朗', () => {
  it('每人都有豪放朗记录', () => {
    for (const key of Object.keys(R8D2775)) {
      const v = r8d2775Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2775Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2775)[0]
    const v = r8d2775Of(key)!
    v.text = '污染'
    expect(r8d2775Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2775Of(bad)).toBeNull()
      expect(r8d2775Line(bad)).toBe('')
      expect(r8d2775Level(bad)).toBe(0)
      expect(isR8D2775(bad)).toBe(false)
    }
  })

  it('r8d2775Ids 与表键一致', () => {
    expect(r8d2775Ids()).toEqual(Object.keys(R8D2775))
  })

  it('r8d2775Level / isR8D2775 一致', () => {
    for (const key of Object.keys(R8D2775)) expect(r8d2775Level(key)).toBe(r8d2775Of(key)!.level)
    const hit = Object.keys(R8D2775).find((k) => r8d2775Level(k) >= 5)!
    expect(isR8D2775(hit)).toBe(true)
    expect(isR8D2775('nope')).toBe(false)
  })

  it('r8d2775Line 含文字', () => {
    const key = Object.keys(R8D2775)[0]
    expect(r8d2775Line(key)).toContain(r8d2775Of(key)!.text)
  })
})
