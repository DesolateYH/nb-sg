import { describe, it, expect } from 'vitest'
import { R8D2069, r8d2069Of, r8d2069Line, r8d2069Level, isR8D2069, r8d2069Ids } from '../shared/social/npcR8d2069'

describe('NPC 英勇风', () => {
  it('每人都有英勇风记录', () => {
    for (const key of Object.keys(R8D2069)) {
      const v = r8d2069Of(key)!
      expect(v.text.length).toBeGreaterThan(0)
      expect(v.level).toBeGreaterThanOrEqual(0)
    }
  })

  it('r8d2069Of 返回副本，未知给 null', () => {
    const key = Object.keys(R8D2069)[0]
    const v = r8d2069Of(key)!
    v.text = '污染'
    expect(r8d2069Of(key)!.text).not.toBe('污染')
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(r8d2069Of(bad)).toBeNull()
      expect(r8d2069Line(bad)).toBe('')
      expect(r8d2069Level(bad)).toBe(0)
      expect(isR8D2069(bad)).toBe(false)
    }
  })

  it('r8d2069Ids 与表键一致', () => {
    expect(r8d2069Ids()).toEqual(Object.keys(R8D2069))
  })

  it('r8d2069Level / isR8D2069 一致', () => {
    for (const key of Object.keys(R8D2069)) expect(r8d2069Level(key)).toBe(r8d2069Of(key)!.level)
    const hit = Object.keys(R8D2069).find((k) => r8d2069Level(k) >= 4)!
    expect(isR8D2069(hit)).toBe(true)
    expect(isR8D2069('nope')).toBe(false)
  })

  it('r8d2069Line 含文字', () => {
    const key = Object.keys(R8D2069)[0]
    expect(r8d2069Line(key)).toContain(r8d2069Of(key)!.text)
  })
})
