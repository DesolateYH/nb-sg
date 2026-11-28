import { describe, it, expect } from 'vitest'
import { R8D0033, r8d0033Of, r8d0033Line, r8d0033Level, isR8D0033, r8d0033Ids } from '../shared/social/npcR8d0033'

describe('NPC 开朗度', () => {
  it('每人都有开朗度记录', () => {
    for (const key of Object.keys(R8D0033)) {
      const v = r8d0033Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d0033Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D0033)[0]
    const v = r8d0033Of(key)!
    v.text = '污染'
    expect(r8d0033Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d0033Of(bad)).toBeNull()
      expect(r8d0033Line(bad)).toBe('')
      expect(r8d0033Level(bad)).toBe(0)
      expect(isR8D0033(bad)).toBe(false)
    }
  })

  it('r8d0033Ids 与表键一致', () => {
    expect(r8d0033Ids()).toEqual(Object.keys(R8D0033))
  })

  it('r8d0033Level / isR8D0033 一致', () => {
    for (const key of Object.keys(R8D0033)) expect(r8d0033Level(key)).toBe(r8d0033Of(key)!.level)
    const hit = Object.keys(R8D0033).find((k) => r8d0033Level(k) >= 3)!
    expect(isR8D0033(hit)).toBe(true)
    expect(isR8D0033('nope')).toBe(false)
  })

  it('r8d0033Line 含文字', () => {
    const key = Object.keys(R8D0033)[0]
    expect(r8d0033Line(key)).toContain(r8d0033Of(key)!.text)
  })
})
