import { describe, it, expect } from 'vitest'
import { R8D0775, r8d0775Of, r8d0775Line, r8d0775Level, isR8D0775, r8d0775Ids } from '../shared/social/npcR8d0775'

describe('NPC 豪放骨', () => {
  it('每人都有豪放骨记录', () => {
    for (const key of Object.keys(R8D0775)) {
      const v = r8d0775Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0775Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0775)[0]
    const v = r8d0775Of(key)!
    v.text = '污染'
    expect(r8d0775Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0775Of(bad)).toBeNull()
      expect(r8d0775Line(bad)).toBe('')
      expect(r8d0775Level(bad)).toBe(0)
      expect(isR8D0775(bad)).toBe(false)
    }
  })

  it('r8d0775Ids 与表键一致', () => {
    expect(r8d0775Ids()).toEqual(Object.keys(R8D0775))
  })

  it('r8d0775Level / isR8D0775 一致', () => {
    for (const key of Object.keys(R8D0775)) expect(r8d0775Level(key)).toBe(r8d0775Of(key)!.level)
    const hit = Object.keys(R8D0775).find((k) => r8d0775Level(k) >= 5)!
    expect(isR8D0775(hit)).toBe(true)
    expect(isR8D0775('nope')).toBe(false)
  })

  it('r8d0775Line 含文字', () => {
    const key = Object.keys(R8D0775)[0]
    expect(r8d0775Line(key)).toContain(r8d0775Of(key)!.text)
  })
})
