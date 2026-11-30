import { describe, it, expect } from 'vitest'
import { R8D1775, r8d1775Of, r8d1775Line, r8d1775Level, isR8D1775, r8d1775Ids } from '../shared/social/npcR8d1775'

describe('NPC 豪放品', () => {
  it('每人都有豪放品记录', () => {
    for (const key of Object.keys(R8D1775)) {
      const v = r8d1775Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d1775Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D1775)[0]
    const v = r8d1775Of(key)!
    v.text = '污染'
    expect(r8d1775Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d1775Of(bad)).toBeNull()
      expect(r8d1775Line(bad)).toBe('')
      expect(r8d1775Level(bad)).toBe(0)
      expect(isR8D1775(bad)).toBe(false)
    }
  })

  it('r8d1775Ids 与表键一致', () => {
    expect(r8d1775Ids()).toEqual(Object.keys(R8D1775))
  })

  it('r8d1775Level / isR8D1775 一致', () => {
    for (const key of Object.keys(R8D1775)) expect(r8d1775Level(key)).toBe(r8d1775Of(key)!.level)
    const hit = Object.keys(R8D1775).find((k) => r8d1775Level(k) >= 5)!
    expect(isR8D1775(hit)).toBe(true)
    expect(isR8D1775('nope')).toBe(false)
  })

  it('r8d1775Line 含文字', () => {
    const key = Object.keys(R8D1775)[0]
    expect(r8d1775Line(key)).toContain(r8d1775Of(key)!.text)
  })
})
